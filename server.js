import express from 'express';
import session from 'express-session';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { diceGameRouter } from './routes/diceGameRoutes.js';
import { authRouter } from './routes/auth.js';
import { meRouter } from './routes/me.js';
import { statsRouter } from './routes/stats.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;

const app = express();

app.use(express.json());
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'dungeon-dice-duel-dev-secret',
    resave: false,
    saveUninitialized: true,
    cookie: { httpOnly: true, sameSite: 'lax' },
  })
);

app.use('/api/auth/me', meRouter);
app.use('/api/auth', authRouter);
app.use('/api/stats', statsRouter);
app.use('/api', diceGameRouter);
app.use(express.static(path.join(__dirname, 'public')));

app.use((req, res) => {
  res.status(404).json({ message: 'Not found' });
});

app.listen(PORT, () => {
  console.log(`Dungeon Dice Duel running at http://localhost:${PORT}`);
});
