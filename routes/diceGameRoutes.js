import { Router } from 'express';
import { createDiceGameEngine } from '../domain/diceGameEngine.js';
import { getAllHeroes } from '../db/heroes.js';
import { createRun, updateRunStats } from '../db/runs.js';

const GUEST_USER_ID = 1;

const heroes = await getAllHeroes();

// One battle engine per browser session so concurrent players don't share state.
const engines = new Map(); // sessionID -> engine

function getEngine(req) {
  let engine = engines.get(req.sessionID);
  if (!engine) {
    engine = createDiceGameEngine(heroes);
    engines.set(req.sessionID, engine);
  }
  return engine;
}

function getUserId(req) {
  return req.session.userId || GUEST_USER_ID;
}

async function ensureRun(req) {
  if (!req.session.runId) {
    req.session.runId = await createRun(getUserId(req));
  }
  return req.session.runId;
}

export const diceGameRouter = Router();

diceGameRouter.get('/heroes', (req, res) => {
  res.json({ heroes: getEngine(req).getHeroes() });
});

diceGameRouter.post('/battle/start', async (req, res) => {
  const heroId = req.body?.heroId;
  if (heroId === undefined || heroId === null || heroId === '') {
    return res.status(400).json({ message: 'Hero ID is required' });
  }

  try {
    await ensureRun(req);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to start run.' });
  }

  const engine = getEngine(req);
  const result = engine.startBattle(heroId);
  if (result.error) {
    return res.status(400).json({ message: result.error });
  }

  res.json({
    playerHero: result.playerHero,
    computerHero: result.computerHero,
    playerHp: result.playerHp,
    computerHp: result.computerHp,
    message: 'Battle started. Roll to attack!',
  });
});

diceGameRouter.post('/battle/round', async (req, res) => {
  const engine = getEngine(req);
  const result = engine.playRound();
  if (result.error) {
    return res.status(400).json({ message: result.error });
  }

  if (result.outcome !== 'ongoing' && req.session.runId) {
    try {
      await updateRunStats(req.session.runId, result.outcome);
    } catch (err) {
      console.error(err);
    }
  }

  res.json(result);
});

diceGameRouter.post('/battle/reset', (req, res) => {
  getEngine(req).resetBattle();
  res.json({ message: 'Battle reset.' });
});
