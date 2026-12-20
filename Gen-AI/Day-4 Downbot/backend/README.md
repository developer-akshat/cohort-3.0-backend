# Downbot authentication backend

## Setup

Use Node.js 20 or newer. Copy `.env.example` to `.env`, set unique JWT secrets
of at least 32 characters, and provide a reachable MongoDB URI.

```sh
npm install
npm run dev
```

The API listens on port `5000` by default. The Vite frontend proxies `/api` to
this server, so no CORS configuration is needed.

Set `COHERE_API_KEY` to enable assistant replies. The server starts without an
API key, but chat requests return `503` until one is configured.

## Authentication API

All responses use `{ "success": true, "message": "...", "data": ... }` on
success and `{ "success": false, "message": "...", "errors": [] }` on failure.
The refresh token is only sent as a strict, HTTP-only cookie.

### `POST /api/v1/auth/register`

Request: `{ "name": "Ada Lovelace", "email": "ada@example.com", "password": "securepass1" }`

Success `201`: `{ "success": true, "message": "Account created", "data": { "accessToken": "...", "user": { "id": "...", "name": "Ada Lovelace", "email": "ada@example.com" } } }`

### `POST /api/v1/auth/login`

Request: `{ "email": "ada@example.com", "password": "securepass1" }`

Success `200`: `{ "success": true, "message": "Login successful", "data": { "accessToken": "...", "user": { "id": "...", "name": "Ada Lovelace", "email": "ada@example.com" } } }`

### `POST /api/v1/auth/refresh`

Send the `refreshToken` cookie. Success `200`: `{ "success": true, "message": "Session refreshed", "data": { "accessToken": "...", "user": { "id": "...", "name": "Ada Lovelace", "email": "ada@example.com" } } }`

### `POST /api/v1/auth/logout`

Send the refresh cookie if present. Success `200`: `{ "success": true, "message": "Logged out", "data": {} }`

### `GET /api/v1/auth/me`

Send `Authorization: Bearer <accessToken>`. Success `200`:
`{ "success": true, "message": "Profile loaded", "data": { "user": { "id": "...", "name": "Ada Lovelace", "email": "ada@example.com" } } }`

## Chat API

Chat routes require `Authorization: Bearer <accessToken>`. Conversations are
owned by the authenticated user; messages and history are stored in MongoDB.

- `GET /api/v1/chat/conversations` lists the current user's conversations.
- `POST /api/v1/chat/conversations` creates a conversation. Optional request:
  `{"title":"A new idea"}`.
- `GET /api/v1/chat/conversations/:conversationId` loads its messages.
- `DELETE /api/v1/chat/conversations/:conversationId` removes that conversation.
- `POST /api/v1/chat/conversations/:conversationId/messages` sends a message.
  Request: `{"content":"Help me think through this idea."}`. The response uses
  `text/event-stream` with `token` events (`{"text":"..."}`), followed by a
  `complete` event containing the updated conversation. Generation errors are
  sent as an `error` event; authentication and validation errors use the
  standard JSON error envelope before streaming starts.
