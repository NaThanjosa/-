import express from 'express';
import { db, getLocalDateString, getSettingsMap } from '../db/database.js';
import { requireAdmin } from '../middleware/auth.js';
import { persistUploadedImage, uploadImage } from '../middleware/upload.js';

const router = express.Router();

router.use(requireAdmin);

function slugify(text) {
  const base = String(text || '')
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
  return base || `cat-${Date.now()}`;
}

function isUniqueError(err) {
  return String(err?.message || '').toLowerCase().includes('unique') || err?.code === '23505';
}

// ==========================================
// DASHBOARD STATS
// ==========================================
router.get('/stats', async (_req, res, next) => {
  try {
    const totals = await db.get(`
      SELECT
        COUNT(*) AS total_games,
        SUM(CASE WHEN is_active = 1 THEN 1 ELSE 0 END) AS active_games,
        SUM(CASE WHEN is_active = 0 THEN 1 ELSE 0 END) AS hidden_games,
        COALESCE(SUM(click_count), 0) AS total_clicks
      FROM games
    `);

    const catCount = await db.get('SELECT COUNT(*) AS count FROM categories');

    const topGames = await db.all(`
      SELECT g.id, g.title, g.price, g.image_url, g.click_count, c.name AS category_name
      FROM games g
      LEFT JOIN categories c ON g.category_id = c.id
      ORDER BY g.click_count DESC, g.sort_order ASC
      LIMIT 6
    `);

    const recentInquiries = await db.all(`
      SELECT id, game_id, game_title, created_at
      FROM inquiry_logs
      ORDER BY id DESC
      LIMIT 12
    `);

    res.json({
      totals: {
        total_games: Number(totals?.total_games || 0),
        active_games: Number(totals?.active_games || 0),
        hidden_games: Number(totals?.hidden_games || 0),
        total_clicks: Number(totals?.total_clicks || 0),
        total_categories: Number(catCount?.count || 0)
      },
      topGames,
      recentInquiries
    });
  } catch (err) {
    next(err);
  }
});

// ==========================================
// SALES SUMMARY & CRUD (EXACT CALCULATION)
// ==========================================
router.get('/sales-summary', async (_req, res, next) => {
  try {
    const last7Dates = [];
    for (let i = 6; i >= 0; i -= 1) {
      last7Dates.push(getLocalDateString(i));
    }
    const startDate = last7Dates[0];

    const dailyTotalsRows = await db.all(
      `SELECT
        sold_at AS day,
        COALESCE(SUM(amount), 0) AS total_amount,
        COALESCE(SUM(quantity), 0) AS total_qty,
        COUNT(*) AS order_count
      FROM sales
      WHERE sold_at >= ?
      GROUP BY sold_at`,
      startDate
    );

    const byDay = new Map(dailyTotalsRows.map((r) => [r.day, r]));

    const dailyChart = last7Dates.map((day) => {
      const row = byDay.get(day);
      return {
        date: day,
        amount: Number(row?.total_amount || 0),
        quantity: Number(row?.total_qty || 0),
        orders: Number(row?.order_count || 0)
      };
    });

    const todayRow = dailyChart[dailyChart.length - 1] || { amount: 0, quantity: 0, orders: 0 };
    const last7DaysAmount = dailyChart.reduce((sum, d) => sum + d.amount, 0);
    const last7DaysQty = dailyChart.reduce((sum, d) => sum + d.quantity, 0);

    const allTime = await db.get(`
      SELECT
        COALESCE(SUM(amount), 0) AS total_amount,
        COALESCE(SUM(quantity), 0) AS total_qty,
        COUNT(*) AS order_count
      FROM sales
    `);

    const recentSales = await db.all(`
      SELECT id, game_id, game_title, unit_price, quantity, amount, note, sold_at, created_at
      FROM sales
      ORDER BY sold_at DESC, id DESC
      LIMIT 15
    `);

    res.json({
      today: {
        amount: todayRow.amount,
        quantity: todayRow.quantity,
        orders: todayRow.orders
      },
      last7Days: {
        amount: last7DaysAmount,
        quantity: last7DaysQty
      },
      allTime: {
        amount: Number(allTime?.total_amount || 0),
        quantity: Number(allTime?.total_qty || 0),
        orders: Number(allTime?.order_count || 0)
      },
      dailyChart,
      recentSales
    });
  } catch (err) {
    next(err);
  }
});

router.post('/sales', async (req, res, next) => {
  try {
    const { game_id, game_title, unit_price, quantity = 1, note = '', sold_at } = req.body || {};

    let finalTitle = String(game_title || '').trim();
    let finalUnitPrice = Number(unit_price);
    const finalGameId = game_id ? Number(game_id) : null;

    if (finalGameId) {
      const game = await db.get('SELECT id, title, price FROM games WHERE id = ?', finalGameId);
      if (game) {
        if (!finalTitle) finalTitle = game.title;
        if (unit_price === undefined || unit_price === '' || Number.isNaN(finalUnitPrice)) {
          finalUnitPrice = Number(game.price);
        }
      }
    }

    if (!finalTitle) {
      return res.status(400).json({ error: 'กรุณาเลือกเกมหรือระบุชื่อเกม' });
    }
    if (Number.isNaN(finalUnitPrice) || finalUnitPrice < 0) {
      return res.status(400).json({ error: 'กรุณาระบุราคาต่อชิ้นที่ถูกต้อง' });
    }

    const finalQty = Math.max(1, Math.floor(Number(quantity) || 1));
    const finalAmount = Math.round(finalUnitPrice * finalQty * 100) / 100;
    const dateStr =
      sold_at && /^\d{4}-\d{2}-\d{2}$/.test(String(sold_at))
        ? String(sold_at)
        : getLocalDateString(0);

    const result = await db.run(
      `INSERT INTO sales (game_id, game_title, unit_price, quantity, amount, note, sold_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      finalGameId,
      finalTitle,
      finalUnitPrice,
      finalQty,
      finalAmount,
      String(note || '').trim(),
      dateStr
    );

    const created = await db.get('SELECT * FROM sales WHERE id = ?', result.lastInsertRowid);
    return res.status(201).json({ sale: created });
  } catch (err) {
    return next(err);
  }
});

router.delete('/sales/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const result = await db.run('DELETE FROM sales WHERE id = ?', id);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'ไม่พบรายการยอดขายที่ต้องการลบ' });
    }
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

// ==========================================
// GAMES CRUD
// ==========================================
router.get('/games', async (_req, res, next) => {
  try {
    const games = await db.all(`
      SELECT
        g.*,
        c.name AS category_name,
        c.slug AS category_slug
      FROM games g
      LEFT JOIN categories c ON g.category_id = c.id
      ORDER BY g.sort_order ASC, g.id DESC
    `);

    res.json({ games });
  } catch (err) {
    next(err);
  }
});

router.post('/games', async (req, res, next) => {
  try {
    const {
      title,
      category_id,
      price,
      original_price,
      image_url,
      description,
      platform,
      custom_contact_url,
      is_active = 1,
      is_featured = 0,
      sort_order = 0
    } = req.body || {};

    if (!title || !String(title).trim()) {
      return res.status(400).json({ error: 'กรุณาระบุชื่อเกม' });
    }

    const parsedPrice = Number(price);
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      return res.status(400).json({ error: 'กรุณาระบุราคาขายที่ถูกต้อง' });
    }

    const parsedOriginal =
      original_price === '' || original_price === null || original_price === undefined
        ? null
        : Number(original_price);

    if (parsedOriginal !== null && (Number.isNaN(parsedOriginal) || parsedOriginal < 0)) {
      return res.status(400).json({ error: 'ราคาเต็มไม่ถูกต้อง' });
    }

    const result = await db.run(
      `INSERT INTO games (
        title, category_id, price, original_price, image_url,
        description, platform, custom_contact_url, is_active, is_featured, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      String(title).trim(),
      category_id ? Number(category_id) : null,
      parsedPrice,
      parsedOriginal,
      String(image_url || '').trim(),
      String(description || '').trim(),
      String(platform || 'Steam').trim(),
      String(custom_contact_url || '').trim(),
      is_active ? 1 : 0,
      is_featured ? 1 : 0,
      Number(sort_order) || 0
    );

    const created = await db.get(
      `SELECT g.*, c.name AS category_name, c.slug AS category_slug
       FROM games g
       LEFT JOIN categories c ON g.category_id = c.id
       WHERE g.id = ?`,
      result.lastInsertRowid
    );

    return res.status(201).json({ game: created });
  } catch (err) {
    return next(err);
  }
});

router.put('/games/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = await db.get('SELECT * FROM games WHERE id = ?', id);
    if (!existing) {
      return res.status(404).json({ error: 'ไม่พบเกมที่ต้องการแก้ไข' });
    }

    const {
      title,
      category_id,
      price,
      original_price,
      image_url,
      description,
      platform,
      custom_contact_url,
      is_active,
      is_featured,
      sort_order
    } = req.body || {};

    if (!title || !String(title).trim()) {
      return res.status(400).json({ error: 'กรุณาระบุชื่อเกม' });
    }

    const parsedPrice = Number(price);
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      return res.status(400).json({ error: 'กรุณาระบุราคาขายที่ถูกต้อง' });
    }

    const parsedOriginal =
      original_price === '' || original_price === null || original_price === undefined
        ? null
        : Number(original_price);

    await db.run(
      `UPDATE games
       SET
         title = ?,
         category_id = ?,
         price = ?,
         original_price = ?,
         image_url = ?,
         description = ?,
         platform = ?,
         custom_contact_url = ?,
         is_active = ?,
         is_featured = ?,
         sort_order = ?,
         updated_at = ?
       WHERE id = ?`,
      String(title).trim(),
      category_id ? Number(category_id) : null,
      parsedPrice,
      parsedOriginal,
      String(image_url ?? existing.image_url).trim(),
      String(description ?? existing.description).trim(),
      String(platform ?? existing.platform).trim(),
      String(custom_contact_url ?? existing.custom_contact_url).trim(),
      is_active !== undefined ? (is_active ? 1 : 0) : existing.is_active,
      is_featured !== undefined ? (is_featured ? 1 : 0) : existing.is_featured,
      sort_order !== undefined ? Number(sort_order) || 0 : existing.sort_order,
      new Date().toISOString(),
      id
    );

    const updated = await db.get(
      `SELECT g.*, c.name AS category_name, c.slug AS category_slug
       FROM games g
       LEFT JOIN categories c ON g.category_id = c.id
       WHERE g.id = ?`,
      id
    );

    return res.json({ game: updated });
  } catch (err) {
    return next(err);
  }
});

router.patch('/games/:id/toggle', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = await db.get('SELECT id, is_active FROM games WHERE id = ?', id);
    if (!existing) {
      return res.status(404).json({ error: 'ไม่พบเกมที่ระบุ' });
    }

    const nextState = existing.is_active ? 0 : 1;
    await db.run(
      'UPDATE games SET is_active = ?, updated_at = ? WHERE id = ?',
      nextState,
      new Date().toISOString(),
      id
    );

    return res.json({ id, is_active: nextState });
  } catch (err) {
    return next(err);
  }
});

router.patch('/games/:id/featured', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = await db.get('SELECT id, is_featured FROM games WHERE id = ?', id);
    if (!existing) {
      return res.status(404).json({ error: 'ไม่พบเกมที่ระบุ' });
    }

    const nextState = existing.is_featured ? 0 : 1;
    await db.run(
      'UPDATE games SET is_featured = ?, updated_at = ? WHERE id = ?',
      nextState,
      new Date().toISOString(),
      id
    );

    return res.json({ id, is_featured: nextState });
  } catch (err) {
    return next(err);
  }
});

router.delete('/games/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const result = await db.run('DELETE FROM games WHERE id = ?', id);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'ไม่พบเกมที่ต้องการลบ' });
    }
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

// ==========================================
// CATEGORIES CRUD
// ==========================================
router.get('/categories', async (_req, res, next) => {
  try {
    const categories = await db.all(`
      SELECT
        c.id,
        c.name,
        c.slug,
        c.sort_order,
        c.created_at,
        COUNT(g.id) AS game_count
      FROM categories c
      LEFT JOIN games g ON g.category_id = c.id
      GROUP BY c.id, c.name, c.slug, c.sort_order, c.created_at
      ORDER BY c.sort_order ASC, c.id ASC
    `);

    res.json({
      categories: categories.map((c) => ({ ...c, game_count: Number(c.game_count || 0) }))
    });
  } catch (err) {
    next(err);
  }
});

router.post('/categories', async (req, res, next) => {
  try {
    const { name, slug, sort_order = 0 } = req.body || {};
    if (!name || !String(name).trim()) {
      return res.status(400).json({ error: 'กรุณาระบุชื่อหมวดหมู่' });
    }

    const finalSlug = slugify(slug || name);
    try {
      const result = await db.run(
        'INSERT INTO categories (name, slug, sort_order) VALUES (?, ?, ?)',
        String(name).trim(),
        finalSlug,
        Number(sort_order) || 0
      );

      const created = await db.get('SELECT * FROM categories WHERE id = ?', result.lastInsertRowid);
      return res.status(201).json({ category: { ...created, game_count: 0 } });
    } catch (err) {
      if (isUniqueError(err)) {
        return res.status(409).json({ error: 'หมวดหมู่หรือ slug นี้มีอยู่แล้ว' });
      }
      throw err;
    }
  } catch (err) {
    return next(err);
  }
});

router.put('/categories/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = await db.get('SELECT * FROM categories WHERE id = ?', id);
    if (!existing) {
      return res.status(404).json({ error: 'ไม่พบหมวดหมู่ที่ต้องการแก้ไข' });
    }

    const { name, slug, sort_order } = req.body || {};
    if (!name || !String(name).trim()) {
      return res.status(400).json({ error: 'กรุณาระบุชื่อหมวดหมู่' });
    }

    const finalSlug = slugify(slug || name);
    try {
      await db.run(
        'UPDATE categories SET name = ?, slug = ?, sort_order = ? WHERE id = ?',
        String(name).trim(),
        finalSlug,
        sort_order !== undefined ? Number(sort_order) || 0 : existing.sort_order,
        id
      );
      const updated = await db.get('SELECT * FROM categories WHERE id = ?', id);
      return res.json({ category: updated });
    } catch (err) {
      if (isUniqueError(err)) {
        return res.status(409).json({ error: 'slug นี้ซ้ำกับหมวดหมู่อื่น' });
      }
      throw err;
    }
  } catch (err) {
    return next(err);
  }
});

router.delete('/categories/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const result = await db.run('DELETE FROM categories WHERE id = ?', id);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'ไม่พบหมวดหมู่ที่ต้องการลบ' });
    }
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

// ==========================================
// SITE SETTINGS (ALL-IN-ONE CMS)
// ==========================================
router.get('/settings', async (_req, res, next) => {
  try {
    res.json({ settings: await getSettingsMap() });
  } catch (err) {
    next(err);
  }
});

router.put('/settings', async (req, res, next) => {
  try {
    const payload = req.body?.settings || req.body || {};
    const now = new Date().toISOString();

    for (const [key, value] of Object.entries(payload)) {
      if (typeof key === 'string' && key.length <= 80) {
        await db.run(
          `INSERT INTO site_settings (key, value, updated_at)
           VALUES (?, ?, ?)
           ON CONFLICT(key) DO UPDATE SET
             value = excluded.value,
             updated_at = excluded.updated_at`,
          key,
          value === null || value === undefined ? '' : String(value),
          now
        );
      }
    }

    res.json({
      settings: await getSettingsMap(),
      message: 'บันทึกการตั้งค่าเว็บไซต์เรียบร้อยแล้ว'
    });
  } catch (err) {
    next(err);
  }
});

// ==========================================
// IMAGE UPLOAD (Local Disk or Supabase Storage)
// ==========================================
router.post('/upload', (req, res) => {
  uploadImage.single('image')(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'อัปโหลดรูปไม่สำเร็จ' });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'กรุณาเลือกไฟล์รูปภาพ' });
    }
    try {
      const uploaded = await persistUploadedImage(req.file);
      return res.json(uploaded);
    } catch (uploadErr) {
      return res.status(500).json({ error: uploadErr.message || 'อัปโหลดรูปไม่สำเร็จ' });
    }
  });
});

export default router;
