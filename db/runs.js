import { getDb, run } from './db.js';

export async function createRun(userId) {
  const db = await getDb();
  const result = await run(
    db,
    'INSERT INTO runs (user_id, total_battles, wins, losses) VALUES (?, 0, 0, 0)',
    [userId]
  );
  return result.lastID;
}

export async function updateRunStats(runId, outcome) {
  const db = await getDb();
  await run(
    db,
    `UPDATE runs
     SET total_battles = total_battles + 1,
         wins = wins + CASE WHEN ? = 'player_win' THEN 1 ELSE 0 END,
         losses = losses + CASE WHEN ? = 'player_loss' THEN 1 ELSE 0 END
     WHERE id = ?`,
    [outcome, outcome, runId]
  );
}
