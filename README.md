# Dungeon Dice Duel

A dice-battle browser game: pick a hero, roll attack/defense dice each round,
and reduce your opponent's HP to zero first. Built with Express, SQLite-compatible
[Turso/libSQL](https://turso.tech) storage, and cookie sessions.

## Run locally

```bash
npm install
npm start
```

Opens at http://localhost:3000. Without Turso env vars, data is stored in
`data/game.db` (a local SQLite file, gitignored).

## Environment variables

| Variable | Purpose |
| --- | --- |
| `PORT` | Port to listen on (Render sets this automatically) |
| `SESSION_SECRET` | Secret for signing session cookies |
| `TURSO_DATABASE_URL` | libSQL URL, e.g. `libsql://<db>-<org>.turso.io` |
| `TURSO_AUTH_TOKEN` | Turso auth token for the database |

When `TURSO_DATABASE_URL`/`TURSO_AUTH_TOKEN` are set, all data (heroes, users,
runs) lives in Turso and survives redeploys. Otherwise it falls back to the
local `data/game.db` file.

## Deploy (Render)

`render.yaml` is included — use Render's **Blueprint** deploy and connect this
repo. Then add `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` in the service's
Environment tab.

## API

- `GET /api/heroes` — hero roster
- `POST /api/battle/start` `{ heroId }` — begin a battle
- `POST /api/battle/round` — play one round
- `POST /api/battle/reset` — abandon the current battle
- `GET /api/stats` — battles/wins/losses for the current user (guest = demo user)
- `POST /api/auth/register` / `login` / `logout`, `GET /api/auth/me`
