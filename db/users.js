import { getDb, run, get } from './db.js';

function rowToUser(row) {
  return {
    id: row.id,
    name: row.name,
    username: row.username,
    password: row.password,
    createdAt: row.created_at,
  };
}

export async function createUser({ name, username, password }) {
  const db = await getDb();
  const result = await run(
    db,
    'INSERT INTO users (name, username, password) VALUES (?, ?, ?)',
    [name, username, password]
  );
  return getUserById(result.lastID);
}

export async function findUserByUsername(username) {
  const db = await getDb();
  const row = await get(db, 'SELECT * FROM users WHERE username = ?', [username]);
  return row ? rowToUser(row) : null;
}

export async function getUserById(id) {
  const db = await getDb();
  const row = await get(db, 'SELECT * FROM users WHERE id = ?', [id]);
  return row ? rowToUser(row) : null;
}
