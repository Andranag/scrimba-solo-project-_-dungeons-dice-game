import { randomUUID } from 'node:crypto';
import { heroes as heroData } from '../data/heroes.js';
import { run, get } from './db.js';
import { hashPassword } from '../domain/auth.js';

const DEMO_USER_ID = 1;

export async function seedHeroes(db) {
  const { count } = await get(db, 'SELECT COUNT(*) AS count FROM heroes');
  if (count > 0) return;

  for (const h of heroData) {
    await run(
      db,
      'INSERT INTO heroes (id, name, attack_power, defense_power, max_hp, image_url) VALUES (?, ?, ?, ?, ?, ?)',
      [h.id, h.name, h.attackPower, h.defensePower, h.maxHp, h.imageUrl]
    );
  }
}

export async function ensureDemoUser(db) {
  const existing = await get(db, 'SELECT id FROM users WHERE id = ?', [DEMO_USER_ID]);
  if (existing) return;

  const { salt, hash } = hashPassword(randomUUID());
  await run(
    db,
    'INSERT INTO users (id, name, username, password) VALUES (?, ?, ?, ?)',
    [DEMO_USER_ID, 'Guest', 'guest', `${salt}:${hash}`]
  );
}
