import { createClient } from '@libsql/client';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { seedHeroes, ensureDemoUser } from './seed.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOCAL_DB_PATH = path.join(__dirname, '..', 'data', 'game.db');

const SCHEMA = `
CREATE TABLE IF NOT EXISTS heroes (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  attack_power INTEGER NOT NULL,
  defense_power INTEGER NOT NULL,
  max_hp INTEGER NOT NULL,
  image_url TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  username TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS runs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  total_battles INTEGER DEFAULT 0,
  wins INTEGER DEFAULT 0,
  losses INTEGER DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
`;

let clientPromise = null;

function createDbClient() {
  const url = process.env.TURSO_DATABASE_URL;
  if (url) {
    return createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });
  }
  const fileUrl = `file:${LOCAL_DB_PATH.replace(/\\/g, '/')}`;
  return createClient({ url: fileUrl });
}

export function getDb() {
  if (!clientPromise) {
    clientPromise = (async () => {
      const client = createDbClient();
      await client.executeMultiple(SCHEMA);
      await seedHeroes(client);
      await ensureDemoUser(client);
      return client;
    })();
  }
  return clientPromise;
}

export async function run(db, sql, params = []) {
  const result = await db.execute({ sql, args: params });
  return { lastID: Number(result.lastInsertRowid ?? 0), changes: result.rowsAffected };
}

export async function get(db, sql, params = []) {
  const result = await db.execute({ sql, args: params });
  return result.rows[0] ?? null;
}

export async function all(db, sql, params = []) {
  const result = await db.execute({ sql, args: params });
  return result.rows;
}
