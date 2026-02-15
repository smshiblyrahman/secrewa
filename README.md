# SecureWA

Production-ready, end-to-end encrypted messaging application (WhatsApp clone).

## Stack

- **Backend**: NestJS microservices (TypeScript), PostgreSQL, MongoDB, Redis, RabbitMQ, Elasticsearch, MinIO, Coturn
- **Frontend**: React 18, Vite, Redux Toolkit, Material-UI, Socket.io-client, E2E encryption (Web Crypto), PWA
- **Infrastructure**: Docker Compose, Kubernetes (namespace), GitHub Actions (CI/CD)

## Quick start

### 1. Start infrastructure

```bash
docker compose -f backend/docker-compose.yml up -d
```

For full stack (Elasticsearch, MinIO, Coturn):

```bash
docker compose -f backend/docker-compose.yml -f backend/docker-compose.full.yml up -d
```

Wait for Postgres and MongoDB to be healthy (~10s).

### 2. Install and run backend

```bash
cd backend
npm install
cd packages/common && npm run build && cd ../..
cd services/auth-service && npm install && npm run start:dev &
cd services/user-service && npm install && npm run start:dev &
cd services/message-service && npm install && npm run start:dev &
```

Or from repo root (after `npm install` at root):

```bash
npm run backend:auth &   # port 3001
npm run backend:user &  # port 3002
npm run backend:message & # port 3003
```

### 3. Install and run frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

### 4. Use the app

1. **Register**: Enter phone (e.g. `+15551234567`) and country code `+1` → Send code.  
   In dev the verification code is printed in the **auth-service** terminal (e.g. `[SecureWA] Verification code for +15551234567: 123456`).
2. Enter the code and (for new user) display name → Register or Log in.
3. **Search** for another user (create a second account in another browser/incognito) and start a chat.
4. Send messages; they are delivered in real time via WebSocket.

## Project structure

```
securewa/
├── backend/
│   ├── packages/common/     # Shared guards, decorators, interfaces
│   ├── services/
│   │   ├── api-gateway/     # HTTP proxy (optional)
│   │   ├── auth-service/       # Register, login, JWT, verification
│   │   ├── user-service/       # Profile, contacts, search
│   │   ├── message-service/    # WebSocket, messages (MongoDB), chats (Postgres)
│   │   ├── media-service/      # MinIO upload, presigned URLs (3004)
│   │   ├── call-service/       # WebRTC signaling, Coturn (3005)
│   │   ├── notification-service/ # Web push, VAPID (3006)
│   │   ├── presence-service/  # Online/typing WebSocket + Redis (3007)
│   │   ├── group-service/      # Group chats CRUD (3008)
│   │   └── search-service/     # Elasticsearch message/user search (3009)
│   ├── docker-compose.yml     # Postgres, MongoDB, Redis, RabbitMQ
│   ├── docker-compose.full.yml # + Elasticsearch, MinIO, Coturn
│   └── scripts/init-db.sql
├── frontend/                # React + Vite + Redux + MUI
└── cursor-securewa-prompt.md
```

## Environment

- **Auth / User / Message services**: Use same JWT secret for token validation.  
  Set `JWT_SECRET` and `JWT_REFRESH_SECRET` (defaults work for dev).
- **Databases**: Defaults in code match `backend/docker-compose.yml`  
  (Postgres: `securewa` / `securewa_dev_pass` / `securewa_db`; MongoDB: `securewa` / `securewa_dev_pass`).
- **Frontend**: Uses Vite proxy in dev; set `VITE_API_URL` and `VITE_WS_URL` if calling services directly.

## API (via gateway or direct)

- `POST /auth/send-code` – Send verification code (body: `{ phoneNumber, countryCode }`)
- `POST /auth/register` – Register (body: `RegisterDto`)
- `POST /auth/login` – Login (body: `LoginDto`)
- `GET /users/me` – Profile (Bearer token)
- `GET /users/search?q=...` – Search users
- `GET /messages/chats` – List chats (Bearer token)
- `GET /messages/chats/private/:otherUserId` – Get or create private chat
- `GET /messages/chats/:chatId/messages` – Paginated messages
- WebSocket namespace `/messages`: connect with `auth: { token }`; events: `send_message`, `new_message`, `message_sent`, `typing_start`, `typing_stop`, `mark_read`, `join_chat`.
- **Media**: `POST /media/upload` (multipart), `GET /media/url/:fileId`, `DELETE /media/:fileId`.
- **Calls**: WebSocket `/calls` – `call`, `answer`, `offer`, `ice-candidate`, `hangup`; `GET /call/config` (ICE servers).
- **Notifications**: `GET /notifications/vapid-public-key`, `POST /notifications/subscribe`, `POST /notifications/send`.
- **Groups**: `POST /groups`, `GET /groups`, `GET /groups/:chatId`, `POST /groups/:chatId/members`, `DELETE /groups/:chatId/members/:memberId`.
- **Search**: `GET /search/messages?chatId=&q=`, `GET /search/users?q=`.

**Frontend**: E2E encryption (`src/services/encryption/`), PWA (vite-plugin-pwa), push (`PushNotificationService`), voice/video (`useWebRTC`, `IncomingCall`, `ActiveCall`), group chats (`CreateGroupPage`, `/groups/new`).

## CI/CD

- **CI** (`.github/workflows/ci.yml`): Builds backend (common + auth, user, message) and frontend on push/PR to `main` or `develop`. Uses `npm install` when `package-lock.json` is missing; use `npm ci` when lock files exist.
- **Tests** (`.github/workflows/tests.yml`): Installs backend + frontend and runs a smoke build.
- **CD** (`.github/workflows/cd.yml`): Placeholder; add your deploy steps.

To speed up CI and pin versions, commit lock files: run `npm install` in `backend/` and `frontend/` and commit `backend/package-lock.json` and `frontend/package-lock.json`.

## License

MIT
