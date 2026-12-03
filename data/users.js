import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const USERS_FILE = path.join(__dirname, 'users.json');

let users = [];
let nextId = 1;

if (existsSync(USERS_FILE)) {
  try {
    users = JSON.parse(readFileSync(USERS_FILE, 'utf8'));
    nextId = users.reduce((max, u) => Math.max(max, u.id + 1), 1);
  } catch {
    users = [];
  }
}

function persist() {
  writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
}

export function findUserByUsername(username) {
  return users.find((u) => u.username === username) || null;
}

export function findUserById(id) {
  return users.find((u) => u.id === id) || null;
}

export function createUser({ name, username, salt, hash }) {
  const user = {
    id: nextId++,
    name,
    username,
    salt,
    hash,
  };
  users.push(user);
  persist();
  return user;
}
