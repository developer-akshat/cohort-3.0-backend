# Downbot

A full-stack AI chat application with a React interface, Express/MongoDB API,
and LangChain-powered conversations.

## Run locally

Requirements: Node.js 20+ and MongoDB.

1. Copy `backend/.env.example` to `backend/.env`, set a MongoDB URI and two
   different random JWT secrets (at least 32 characters each), and add a
   Cohere API key to enable streamed AI replies.
2. In `backend/`, run `npm install` and then `npm run dev`.
3. In `frontend/`, run `npm install` and then `npm run dev`.
4. Open the Vite URL shown in the frontend terminal.

Vite proxies `/api` to `http://localhost:5000`; requests and the HTTP-only
refresh cookie stay same-origin during development. The backend deliberately
does not enable CORS.

The authentication and chat APIs are documented in
[backend/README.md](./backend/README.md).

## Structure

- `backend/`: Express and MongoDB auth/chat API using JavaScript ESM and LangChain.
- `frontend/src/hooks/`: React hooks for authentication state/actions.
- `frontend/src/ui/`: Pages and reusable components.
- `frontend/src/state/`: Redux Toolkit store and auth slice.
- `frontend/src/api/`: Axios requests to the backend.
