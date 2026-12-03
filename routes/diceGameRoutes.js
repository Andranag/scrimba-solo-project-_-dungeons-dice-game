import { createDiceGameEngine } from '../domain/diceGameEngine.js';
import { heroes } from '../data/heroes.js';
import { sendJson, readJsonBody } from './httpUtils.js';

function getEngine(session) {
  if (!session.engine) {
    session.engine = createDiceGameEngine(heroes);
  }
  return session.engine;
}

function sendEngineError(res, result) {
  sendJson(res, 400, { message: result.error });
}

export async function handleDiceGameRequest(req, res, pathname, session) {
  if (!pathname.startsWith('/api/')) return false;

  const engine = getEngine(session);

  if (pathname === '/api/heroes' && req.method === 'GET') {
    sendJson(res, 200, { heroes: engine.getHeroes() });
    return true;
  }

  if (pathname === '/api/battle/start' && req.method === 'POST') {
    const body = await readJsonBody(req);
    if (!body) {
      sendJson(res, 400, { message: 'Invalid request body.' });
      return true;
    }

    const result = engine.startBattle(body.heroId);
    if (result.error) {
      sendEngineError(res, result);
      return true;
    }

    sendJson(res, 200, {
      playerHero: result.playerHero,
      computerHero: result.computerHero,
      playerHp: result.playerHp,
      computerHp: result.computerHp,
    });
    return true;
  }

  if (pathname === '/api/battle/round' && req.method === 'POST') {
    const result = engine.playRound();
    if (result.error) {
      sendEngineError(res, result);
      return true;
    }

    sendJson(res, 200, result);
    return true;
  }

  if (pathname === '/api/battle/reset' && req.method === 'POST') {
    engine.resetBattle();
    sendJson(res, 200, { message: 'The dungeon has been reset.' });
    return true;
  }

  return false;
}
