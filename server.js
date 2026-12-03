import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createSessionToken } from './domain/auth.js';
import { handleAuthRequest } from './routes/authRoutes.js';
import { handleDiceGameRequest } from './routes/diceGameRoutes.js';
import { sendJson } from './routes/httpUtils.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, 'public');
const PORT = process.env.PORT || 3000;
const SESSION_COOKIE = 'ddd_session';
const SESSION_MAX_AGE_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

const sessions = new Map(); // token -> { token, user, engine, createdAt }

function parseCookies(req) {
  const header = req.headers.cookie;
  if (!header) return {};
  return Object.fromEntries(
    header.split(';').map((pair) => {
      const idx = pair.indexOf('=');
      if (idx === -1) return [pair.trim(), ''];
      return [pair.slice(0, idx).trim(), decodeURIComponent(pair.slice(idx + 1).trim())];
    })
  );
}

function getSession(req, res) {
  const token = parseCookies(req)[SESSION_COOKIE];
  const existing = token && sessions.get(token);
  if (existing) return existing;

  const session = {
    token: createSessionToken(),
    user: null,
    engine: null,
    createdAt: Date.now(),
  };
  sessions.set(session.token, session);

  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE}=${session.token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${Math.floor(SESSION_MAX_AGE_MS / 1000)}`
  );
  return session;
}

async function serveStatic(req, res, pathname) {
  let filePath = pathname === '/' ? '/index.html' : pathname;
  const resolved = path.normalize(path.join(PUBLIC_DIR, filePath));

  if (!resolved.startsWith(PUBLIC_DIR)) {
    sendJson(res, 403, { message: 'Forbidden' });
    return;
  }

  try {
    const data = await readFile(resolved);
    const ext = path.extname(resolved).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(data);
  } catch {
    sendJson(res, 404, { message: 'Not found' });
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = url.pathname;

  try {
    if (pathname.startsWith('/api/')) {
      const session = getSession(req, res);
      const handled =
        (await handleAuthRequest(req, res, pathname, session)) ||
        (await handleDiceGameRequest(req, res, pathname, session));
      if (!handled) {
        sendJson(res, 404, { message: 'Unknown API route.' });
      }
      return;
    }

    await serveStatic(req, res, pathname);
  } catch (err) {
    console.error(err);
    if (!res.headersSent) {
      sendJson(res, 500, { message: 'Internal server error.' });
    }
  }
});

server.listen(PORT, () => {
  console.log(`Dungeon Dice Duel running at http://localhost:${PORT}`);
});
