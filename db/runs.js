import { getDb, run, get, all } from './db.js';

function rowToRun(row) {
  return {
    id: row.id,
    userId: row.user_id,
    totalBattles: row.total_battles,
    wins: row.wins,
    losses: row.losses,
    draws: row.total_battles - row.wins - row.losses,
    createdAt: row.created_at,
  };
}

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

export async function getRunById(runId) {
  const db = await getDb();
  const row = await get(db, 'SELECT * FROM runs WHERE id = ?', [runId]);
  return row ? rowToRun(row) : null;
}

export async function getUserTotals(userId) {
  const db = await getDb();
  const row = await get(
    db,
    `SELECT COALESCE(SUM(total_battles), 0) AS totalBattles,
            COALESCE(SUM(wins), 0) AS wins,
            COALESCE(SUM(losses), 0) AS losses,
            COUNT(*) AS runs
     FROM runs WHERE user_id = ?`,
    [userId]
  );
  return {
    totalBattles: row.totalBattles,
    wins: row.wins,
    losses: row.losses,
    draws: row.totalBattles - row.wins - row.losses,
    runs: row.runs,
  };
}

export async function getBestRun(userId) {
  const db = await getDb();
  const row = await get(
    db,
    `SELECT * FROM runs WHERE user_id = ?
     ORDER BY wins DESC, total_battles DESC, id DESC LIMIT 1`,
    [userId]
  );
  return row ? rowToRun(row) : null;
}
