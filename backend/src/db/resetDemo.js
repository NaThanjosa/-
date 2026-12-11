import 'dotenv/config';
import { db, initDatabase, seedDefaultSales } from './database.js';
import { DEFAULT_GAMES, DEFAULT_INQUIRY_LOGS, DEFAULT_SETTINGS } from './seedData.js';

await initDatabase();

for (const g of DEFAULT_GAMES) {
  await db.run(
    'UPDATE games SET click_count = ?, is_featured = ? WHERE title = ?',
    g.click_count || 0,
    g.is_featured ? 1 : 0,
    g.title
  );
}

await db.run('DELETE FROM inquiry_logs');
const gamesList = await db.all('SELECT id, title FROM games');
const gameMap = new Map(gamesList.map((g) => [g.title, g.id]));

for (const log of DEFAULT_INQUIRY_LOGS) {
  const ts = new Date(Date.now() - log.minutes_ago * 60 * 1000).toISOString();
  await db.run(
    'INSERT INTO inquiry_logs (game_id, game_title, created_at) VALUES (?, ?, ?)',
    gameMap.get(log.game_title) ?? null,
    log.game_title,
    ts
  );
}

const demoKeys = [
  'logo_url',
  'site_theme',
  'announcement_text',
  'contact_secondary_label',
  'contact_secondary_url',
  'monthly_top_title',
  'monthly_top_month',
  'monthly_top_subtitle'
];
const now = new Date().toISOString();
for (const key of demoKeys) {
  await db.run(
    `INSERT INTO site_settings (key, value, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET
       value = excluded.value,
       updated_at = excluded.updated_at`,
    key,
    DEFAULT_SETTINGS[key],
    now
  );
}

await seedDefaultSales(true);

const totals = await db.get('SELECT SUM(click_count) AS clicks FROM games');
const salesTot = await db.get('SELECT SUM(amount) AS amt FROM sales');
console.log(
  `Demo mock data applied! total_clicks=${totals?.clicks || 0}, total_sales=${salesTot?.amt || 0}`
);
process.exit(0);
