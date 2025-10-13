# Telegram-like MVP

## Prerequisites
- Node.js 18+

## Backend
- Location: `server`
- Env: copy `server/.env` and adjust `JWT_SECRET` as needed.

Commands:

```
# install
npm --prefix server install

# migrate db
npm --prefix server run prisma:migrate -- --name init

# dev
npm --prefix server run dev

# build
npm --prefix server run build && npm --prefix server start
```

Endpoints:
- POST `/api/auth/register` { username, displayName, password }
- POST `/api/auth/login` { username, password }
- GET `/api/me` (Bearer token)
- GET `/api/conversations` (Bearer token)
- POST `/api/conversations` { isGroup, title?, memberUsernames[] } (Bearer)
- GET `/api/messages/:conversationId` (Bearer)
- POST `/api/messages/:conversationId` { content } (Bearer)

Socket.IO:
- Connect to the server root with `{ auth: { token } }`
- Emit `join` with `conversationId`

## Frontend
- Location: `web`
- Env: `web/.env` with `VITE_API_URL` pointing to backend (default http://localhost:4000)

Commands:
```
npm --prefix web install
npm --prefix web run dev
```

## Notes
- SQLite for dev; swap Prisma datasource for Postgres in prod.
