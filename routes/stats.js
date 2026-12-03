import { Router } from 'express';
import { getUserTotals, getBestRun, getRunById } from '../db/runs.js';

const GUEST_USER_ID = 1;

export const statsRouter = Router();

statsRouter.get('/', async (req, res) => {
  try {
    const isGuest = !req.session.userId;
    const userId = req.session.userId || GUEST_USER_ID;

    const [totals, bestRun, currentRun] = await Promise.all([
      getUserTotals(userId),
      getBestRun(userId),
      req.session.runId ? getRunById(req.session.runId) : null,
    ]);

    res.json({
      isGuest,
      userId,
      name: req.session.userName || 'Guest',
      totals,
      bestRun,
      currentRun,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load stats.' });
  }
});
