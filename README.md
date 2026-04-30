# Hackathon Project

This repository contains a full-stack application with a Node.js/Express backend and a Vite-based frontend.

## Backend

Location: `backend/`

Start the backend server:

```bash
cd backend
npm install
npm start
```

The server uses:
- `express`
- `cors`
- `dotenv`
- `mongoose`

## Frontend

Location: `frontend/`

Start the frontend app:

```bash
cd frontend
npm install
npm run dev
```

## Notes

- Ensure MongoDB is running and any required environment variables are configured in `backend/.env`.
- The backend runs on the Node.js `server.js` entry point.

## Deployment

Build and run with Docker:

```bash
docker build -t hackathon-app .
docker run -p 5000:5000 --env-file ./backend/.env hackathon-app
```

Then open `http://localhost:5000`.

The frontend uses a relative API path (`/api/chat`) so the backend and frontend can be hosted together in one container.
