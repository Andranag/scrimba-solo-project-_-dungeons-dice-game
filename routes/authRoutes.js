import { hashPassword, verifyPassword } from '../domain/auth.js';
import { findUserByUsername, createUser } from '../data/users.js';
import { sendJson, readJsonBody } from './httpUtils.js';

const USERNAME_PATTERN = /^[a-zA-Z0-9_-]{1,20}$/;

function publicUser(user) {
  return { id: user.id, name: user.name, username: user.username };
}

export async function handleAuthRequest(req, res, pathname, session) {
  if (!pathname.startsWith('/api/auth')) return false;

  if (pathname === '/api/auth/me' && req.method === 'GET') {
    if (session.user) {
      sendJson(res, 200, { isLoggedIn: true, name: session.user.name });
    } else {
      sendJson(res, 200, { isLoggedIn: false });
    }
    return true;
  }

  if (pathname === '/api/auth/register' && req.method === 'POST') {
    const body = await readJsonBody(req);
    if (!body) {
      sendJson(res, 400, { error: 'Invalid request body.' });
      return true;
    }

    const name = String(body.name || '').trim();
    const username = String(body.username || '').trim();
    const password = String(body.password || '');

    if (!name) {
      sendJson(res, 400, { error: 'Name is required.' });
      return true;
    }
    if (!USERNAME_PATTERN.test(username)) {
      sendJson(res, 400, { error: 'Username must be 1-20 letters, numbers, underscores, or hyphens.' });
      return true;
    }
    if (password.length < 4) {
      sendJson(res, 400, { error: 'Password must be at least 4 characters.' });
      return true;
    }
    if (findUserByUsername(username)) {
      sendJson(res, 400, { error: 'That username is already taken.' });
      return true;
    }

    const { salt, hash } = hashPassword(password);
    const user = createUser({ name, username, salt, hash });
    session.user = publicUser(user);
    sendJson(res, 200, { ok: true, name: user.name });
    return true;
  }

  if (pathname === '/api/auth/login' && req.method === 'POST') {
    const body = await readJsonBody(req);
    if (!body) {
      sendJson(res, 400, { error: 'Invalid request body.' });
      return true;
    }

    const username = String(body.username || '').trim();
    const password = String(body.password || '');

    const user = findUserByUsername(username);
    if (!user || !verifyPassword(password, user.salt, user.hash)) {
      sendJson(res, 401, { error: 'Invalid username or password.' });
      return true;
    }

    session.user = publicUser(user);
    sendJson(res, 200, { ok: true, name: user.name });
    return true;
  }

  if (pathname === '/api/auth/logout' && req.method === 'POST') {
    session.user = null;
    sendJson(res, 200, { ok: true });
    return true;
  }

  return false;
}
