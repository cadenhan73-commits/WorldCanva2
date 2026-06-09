# WorldCanva

A single-page real-time collaborative canvas web app. No landing page — load directly into the canvas experience.

## Project Structure

```
WorldCanva/
├── client/     # React + Vite frontend
├── server/     # Node.js y-websocket server
└── README.md
```

## Prerequisites

- Node.js 18+
- npm

## Running Locally

You need to run both the server and the client simultaneously in separate terminals.

### 1. Start the WebSocket server

```bash
cd server
npm install
npm start
```

The server runs on port `1234` by default. Set `PORT` in `.env` to customize.

### 2. Start the frontend

In a new terminal:

```bash
cd client
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` by default.

### Environment Variables

Copy `.env.example` to `.env` in each folder and adjust as needed.

- **client/.env**
  - `VITE_WS_URL` — WebSocket server URL (e.g., `ws://localhost:1234`)

- **server/.env**
  - `PORT` — Server port (default: `1234`)
  - `ALLOWED_ORIGIN` — Frontend URL for CORS in production (e.g., `http://localhost:5173`)

## Tech Stack

- **Frontend:** React + Vite, Konva.js + react-konva, Yjs + y-websocket, Zustand, Tailwind CSS
- **Backend:** Node.js, y-websocket, LevelDB
