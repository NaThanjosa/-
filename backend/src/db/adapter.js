import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import pg from 'pg';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const RAW_DATABASE_URL = (process.env.DATABASE_URL || '').trim();
function isValidPostgresUrl(url) {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return (
      (parsed.protocol === 'postgres:' || parsed.protocol === 'postgresql:') &&
      Boolean(parsed.hostname) &&
      parsed.hostname.includes('.')
    );
  } catch {
    return false;
  }
}

export const isPostgres = isValidPostgresUrl(RAW_DATABASE_URL);
const DATABASE_URL = isPostgres ? RAW_DATABASE_URL : '';

if (RAW_DATABASE_URL && !isPostgres) {
  console.warn('[DB] Ignoring invalid DATABASE_URL; falling back to SQLite');
}

let pgPool = null;
let sqliteDb = null;

if (isPostgres) {
  const { Pool } = pg;
  pgPool = new Pool({
    connectionString: DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });
  console.log('[DB] Using Supabase / PostgreSQL via DATABASE_URL');
} else {
  const dataDir = path.resolve(__dirname, '../../data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  const dbPath = path.join(dataDir, 'wanted_shop.sqlite');
  sqliteDb = new DatabaseSync(dbPath);
  sqliteDb.exec('PRAGMA foreign_keys = ON;');
  sqliteDb.exec('PRAGMA journal_mode = WAL;');
  console.log('[DB] Using local SQLite database');
}

function toPgSql(sql) {
  let index = 0;
  return sql.replace(/\?/g, () => `$${++index}`);
}

export const dbAdapter = {
  isPostgres,

  async exec(sql) {
    if (isPostgres) {
      await pgPool.query(sql);
    } else {
      sqliteDb.exec(sql);
    }
  },

  async get(sql, ...params) {
    if (isPostgres) {
      const res = await pgPool.query(toPgSql(sql), params);
      return res.rows[0];
    }
    return sqliteDb.prepare(sql).get(...params);
  },

  async all(sql, ...params) {
    if (isPostgres) {
      const res = await pgPool.query(toPgSql(sql), params);
      return res.rows;
    }
    return sqliteDb.prepare(sql).all(...params);
  },

  async run(sql, ...params) {
    if (isPostgres) {
      let pgSql = toPgSql(sql).trim();
      const isInsert = /^INSERT\s+INTO/i.test(pgSql);
      const hasReturning = /\bRETURNING\b/i.test(pgSql);
      const hasOnConflictDoNothing = /\bON\s+CONFLICT\b.*\bDO\s+NOTHING\b/i.test(pgSql);
      const isSettingsTable = /INSERT\s+INTO\s+site_settings/i.test(pgSql);

      if (isInsert && !hasReturning && !hasOnConflictDoNothing && !isSettingsTable) {
        pgSql = `${pgSql.replace(/;$/, '')} RETURNING id`;
      }

      const res = await pgPool.query(pgSql, params);
      return {
        changes: res.rowCount || 0,
        lastInsertRowid: res.rows?.[0]?.id ?? null
      };
    }

    const res = sqliteDb.prepare(sql).run(...params);
    return {
      changes: res.changes || 0,
      lastInsertRowid: res.lastInsertRowid ?? null
    };
  }
};

