# mern-app

MERN Steps Demo

Quick MERN app showing sequential fetching and rendering of steps.

Server (Express)

- API endpoints:
  - GET `/api/health`
  - GET `/api/step/:step`
  - GET `/api/steps`

- Run with in-process data (no MongoDB needed):

```bash
cd server
npm run start:fake
```

The server starts on `http://localhost:3001`.

Client (React + Vite)

- Dev server proxies `/api` to `http://localhost:3001`.
- Start client:

```bash
cd client/client
npm run dev
```

Open the shown URL. You should see the values A, B, C rendered in order.

Notes

- To use a real MongoDB, set `MONGODB_URI` (and optionally `MONGODB_DB`) and run `npm start` in `server/`.
- Default port: 3001. Configure with `PORT`.