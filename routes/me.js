import { Router } from 'express';

export const meRouter = Router();

meRouter.get('/', (req, res) => {
  try {
    if (req.session.userId) {
      return res.status(200).json({ isLoggedIn: true, name: req.session.userName });
    }
    return res.status(200).json({ isLoggedIn: false });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});
