import express from 'express';
import { db, getSettingsMap } from '../db/database.js';

const router = express.Router();

// GET /api/public/storefront - All data needed for initial render
router.get('/storefront', async (_req, res, next) => {
  try {
    const settings = await getSettingsMap();
    const categories = await db.all(
      'SELECT id, name, slug, sort_order FROM categories ORDER BY sort_order ASC, id ASC'
    );

    const games = await db.all(`
      SELECT
        g.id,
        g.title,
        g.category_id,
        c.name AS category_name,
        c.slug AS category_slug,
        g.price,
        g.original_price,
        g.image_url,
        g.description,
        g.platform,
        g.custom_contact_url,
        g.is_featured,
        g.sort_order,
        g.click_count
      FROM games g
      LEFT JOIN categories c ON g.category_id = c.id
      WHERE g.is_active = 1
      ORDER BY g.sort_order ASC, g.id DESC
    `);

    res.json({ settings, categories, games });
  } catch (err) {
    next(err);
  }
});

// POST /api/public/games/:id/inquiry - Track when a customer clicks "ทักแชทซื้อ"
router.post('/games/:id/inquiry', async (req, res, next) => {
  try {
    const gameId = Number(req.params.id);
    if (!Number.isInteger(gameId)) {
      return res.status(400).json({ error: 'Invalid game id' });
    }

    const game = await db.get('SELECT id, title FROM games WHERE id = ?', gameId);
    if (!game) {
      return res.status(404).json({ error: 'ไม่พบเกมที่ระบุ' });
    }

    await db.run('UPDATE games SET click_count = click_count + 1 WHERE id = ?', game.id);
    await db.run(
      'INSERT INTO inquiry_logs (game_id, game_title, created_at) VALUES (?, ?, ?)',
      game.id,
      game.title,
      new Date().toISOString()
    );

    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

export default router;
