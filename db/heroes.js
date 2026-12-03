import { getDb, all } from './db.js';

function rowToHero(row) {
  return {
    id: row.id,
    name: row.name,
    attackPower: row.attack_power,
    defensePower: row.defense_power,
    maxHp: row.max_hp,
    imageUrl: row.image_url,
  };
}

export async function getAllHeroes() {
  const db = await getDb();
  const rows = await all(db, 'SELECT * FROM heroes ORDER BY id');
  return rows.map(rowToHero);
}
