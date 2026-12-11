import bcrypt from 'bcryptjs';
import { dbAdapter, isPostgres } from './adapter.js';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_GAMES,
  DEFAULT_INQUIRY_LOGS,
  DEFAULT_SETTINGS
} from './seedData.js';

export { dbAdapter as db, isPostgres };

export function getLocalDateString(daysAgo = 0) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export async function initDatabase() {
  if (isPostgres) {
    await dbAdapter.exec(`
      CREATE TABLE IF NOT EXISTS admins (
        id SERIAL PRIMARY KEY,
        username TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS site_settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL DEFAULT '',
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS categories (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        slug TEXT NOT NULL UNIQUE,
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS games (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
        price NUMERIC(10, 2) NOT NULL DEFAULT 0,
        original_price NUMERIC(10, 2),
        image_url TEXT NOT NULL DEFAULT '',
        description TEXT NOT NULL DEFAULT '',
        platform TEXT NOT NULL DEFAULT 'Steam',
        custom_contact_url TEXT NOT NULL DEFAULT '',
        is_active INTEGER NOT NULL DEFAULT 1,
        is_featured INTEGER NOT NULL DEFAULT 0,
        sort_order INTEGER NOT NULL DEFAULT 0,
        click_count INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS inquiry_logs (
        id SERIAL PRIMARY KEY,
        game_id INTEGER REFERENCES games(id) ON DELETE SET NULL,
        game_title TEXT NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS sales (
        id SERIAL PRIMARY KEY,
        game_id INTEGER REFERENCES games(id) ON DELETE SET NULL,
        game_title TEXT NOT NULL,
        unit_price NUMERIC(10, 2) NOT NULL DEFAULT 0,
        quantity INTEGER NOT NULL DEFAULT 1,
        amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
        note TEXT NOT NULL DEFAULT '',
        sold_at TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);
  } else {
    await dbAdapter.exec(`
      CREATE TABLE IF NOT EXISTS admins (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        created_at TEXT DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS site_settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL DEFAULT '',
        updated_at TEXT DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        slug TEXT NOT NULL UNIQUE,
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TEXT DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS games (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
        price REAL NOT NULL DEFAULT 0,
        original_price REAL,
        image_url TEXT NOT NULL DEFAULT '',
        description TEXT NOT NULL DEFAULT '',
        platform TEXT NOT NULL DEFAULT 'Steam',
        custom_contact_url TEXT NOT NULL DEFAULT '',
        is_active INTEGER NOT NULL DEFAULT 1,
        is_featured INTEGER NOT NULL DEFAULT 0,
        sort_order INTEGER NOT NULL DEFAULT 0,
        click_count INTEGER NOT NULL DEFAULT 0,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS inquiry_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        game_id INTEGER REFERENCES games(id) ON DELETE SET NULL,
        game_title TEXT NOT NULL,
        created_at TEXT DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS sales (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        game_id INTEGER REFERENCES games(id) ON DELETE SET NULL,
        game_title TEXT NOT NULL,
        unit_price REAL NOT NULL DEFAULT 0,
        quantity INTEGER NOT NULL DEFAULT 1,
        amount REAL NOT NULL DEFAULT 0,
        note TEXT NOT NULL DEFAULT '',
        sold_at TEXT NOT NULL DEFAULT (date('now', 'localtime')),
        created_at TEXT DEFAULT (datetime('now', 'localtime'))
      );
    `);
  }

  await seedDefaults();
}

async function seedDefaults() {
  // 1. Remove legacy 'admin' / 'admon123' accounts if present and seed default admin
  await dbAdapter.run("DELETE FROM admins WHERE LOWER(username) IN ('admin', 'admon123')");
  const adminRow = await dbAdapter.get('SELECT COUNT(*) AS count FROM admins');
  if (Number(adminRow?.count || 0) === 0) {
    const envUser = (process.env.ADMIN_DEFAULT_USERNAME || '').trim();
    const envPass = (process.env.ADMIN_DEFAULT_PASSWORD || '').trim();
    const isLegacyEnv = ['admin', 'admon123'].includes(envUser.toLowerCase());
    const username = !envUser || isLegacyEnv ? 'admin123' : envUser;
    const password = !envPass || isLegacyEnv ? 'admin456' : envPass;
    const hash = bcrypt.hashSync(password, 10);
    await dbAdapter.run('INSERT INTO admins (username, password_hash) VALUES (?, ?)', username, hash);
    console.log(`[DB] Seeded default admin account: ${username}`);
  }

  // 2. Default site settings
  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    const existing = await dbAdapter.get('SELECT key FROM site_settings WHERE key = ?', key);
    if (!existing) {
      await dbAdapter.run('INSERT INTO site_settings (key, value) VALUES (?, ?)', key, String(value));
    }
  }

  // 3. Default categories
  const catRow = await dbAdapter.get('SELECT COUNT(*) AS count FROM categories');
  if (Number(catRow?.count || 0) === 0) {
    for (const cat of DEFAULT_CATEGORIES) {
      await dbAdapter.run(
        'INSERT INTO categories (name, slug, sort_order) VALUES (?, ?, ?)',
        cat.name,
        cat.slug,
        cat.sort_order
      );
    }
    console.log(`[DB] Seeded ${DEFAULT_CATEGORIES.length} default categories`);
  }

  // 4. Default games
  const gameRow = await dbAdapter.get('SELECT COUNT(*) AS count FROM games');
  if (Number(gameRow?.count || 0) === 0) {
    const categories = await dbAdapter.all('SELECT id, slug FROM categories');
    const catMap = new Map(categories.map((c) => [c.slug, c.id]));

    for (const game of DEFAULT_GAMES) {
      await dbAdapter.run(
        `INSERT INTO games (
          title, category_id, price, original_price, image_url,
          description, platform, is_featured, click_count, sort_order, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        game.title,
        catMap.get(game.category_slug) ?? null,
        game.price,
        game.original_price,
        game.image_url,
        game.description,
        game.platform,
        game.is_featured ? 1 : 0,
        game.click_count || 0,
        game.sort_order
      );
    }
    console.log(`[DB] Seeded ${DEFAULT_GAMES.length} default games`);
  }

  // 5. Default inquiry logs
  const logRow = await dbAdapter.get('SELECT COUNT(*) AS count FROM inquiry_logs');
  if (Number(logRow?.count || 0) === 0) {
    const gamesList = await dbAdapter.all('SELECT id, title FROM games');
    const gameMap = new Map(gamesList.map((g) => [g.title, g.id]));
    for (const item of DEFAULT_INQUIRY_LOGS) {
      const ts = new Date(Date.now() - item.minutes_ago * 60 * 1000).toISOString();
      await dbAdapter.run(
        'INSERT INTO inquiry_logs (game_id, game_title, created_at) VALUES (?, ?, ?)',
        gameMap.get(item.game_title) ?? null,
        item.game_title,
        ts
      );
    }
  }
}

export async function seedDefaultSales(forceReset = false) {
  if (forceReset) {
    await dbAdapter.run('DELETE FROM sales');
  }
  const salesRow = await dbAdapter.get('SELECT COUNT(*) AS count FROM sales');
  if (Number(salesRow?.count || 0) > 0) return;

  const gamesList = await dbAdapter.all('SELECT id, title, price FROM games');
  const gameMap = new Map(gamesList.map((g) => [g.title, g]));

  const demoSales = [
    { title: 'Elden Ring', qty: 1, daysAgo: 6 },
    { title: 'Grand Theft Auto V', qty: 2, daysAgo: 6 },
    { title: 'Cyberpunk 2077', qty: 2, daysAgo: 5 },
    { title: 'Stardew Valley', qty: 1, daysAgo: 5 },
    { title: 'Red Dead Redemption 2', qty: 2, daysAgo: 4 },
    { title: 'Black Myth: Wukong', qty: 1, daysAgo: 4 },
    { title: 'Palworld', qty: 2, daysAgo: 3 },
    { title: 'Hades', qty: 1, daysAgo: 3 },
    { title: 'Elden Ring', qty: 2, daysAgo: 2 },
    { title: 'Grand Theft Auto V', qty: 1, daysAgo: 2 },
    { title: 'Cyberpunk 2077', qty: 1, daysAgo: 1 },
    { title: 'Black Myth: Wukong', qty: 2, daysAgo: 1 },
    { title: 'Elden Ring', qty: 1, daysAgo: 0 },
    { title: 'Grand Theft Auto V', qty: 2, daysAgo: 0 },
    { title: 'Red Dead Redemption 2', qty: 1, daysAgo: 0 }
  ];

  for (const s of demoSales) {
    const g = gameMap.get(s.title);
    const unitPrice = g ? Number(g.price) : 500;
    const qty = Number(s.qty) || 1;
    const amount = unitPrice * qty;
    const soldAt = getLocalDateString(s.daysAgo);
    await dbAdapter.run(
      `INSERT INTO sales (game_id, game_title, unit_price, quantity, amount, note, sold_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      g ? g.id : null,
      s.title,
      unitPrice,
      qty,
      amount,
      'เดโม่ยอดขาย',
      soldAt
    );
  }
}

export async function getSettingsMap() {
  const rows = await dbAdapter.all('SELECT key, value FROM site_settings');
  const map = { ...DEFAULT_SETTINGS };
  for (const row of rows) {
    map[row.key] = row.value;
  }
  return map;
}
