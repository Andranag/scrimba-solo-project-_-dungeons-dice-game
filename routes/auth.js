import { Router } from 'express';
import { hashForStorage, verifyStoredPassword } from '../domain/auth.js';
import { createUser, findUserByUsername } from '../db/users.js';

const USERNAME_PATTERN = /^[a-zA-Z0-9_-]{1,20}$/;

export const authRouter = Router();

authRouter.post('/register', async (req, res) => {
  try {
    const name = String(req.body?.name || '').trim();
    const username = String(req.body?.username || '').trim();
    const password = String(req.body?.password || '');

    if (!name || !username || !password) {
      return res.status(400).json({ error: 'All fields are required.' });
    }
    if (!USERNAME_PATTERN.test(username)) {
      return res
        .status(400)
        .json({ error: 'Username must be 1–20 characters, using letters, numbers, _ or -.' });
    }
    if (await findUserByUsername(username)) {
      return res.status(400).json({ error: 'Username already in use.' });
    }

    const user = await createUser({
      name,
      username,
      password: hashForStorage(password),
    });

    req.session.userId = user.id;
    req.session.userName = user.name;
    return res.status(201).json({ message: 'User registered' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Registration failed. Please try again.' });
  }
});

authRouter.post('/login', async (req, res) => {
  try {
    const username = String(req.body?.username || '').trim();
    const password = String(req.body?.password || '');

    if (!username || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const user = await findUserByUsername(username);
    if (!user || !verifyStoredPassword(password, user.password)) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    req.session.userId = user.id;
    req.session.userName = user.name;
    return res.status(200).json({ message: 'Logged in' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Login failed. Please try again.' });
  }
});

authRouter.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.status(200).json({ message: 'Logged out' });
  });
});
