# Student Grievance Management System

MERN application for student authentication and grievance management. The project is set up to run locally with separate frontend/backend processes and to deploy on Render as a single Node web service that serves the built React app.

## Project Structure

- `frontend/` - React + Vite client
- `backend/` - Express + MongoDB API
- `render.yaml` - Render service blueprint

## Environment Variables

### Backend: `backend/.env`

Copy `backend/.env.example` to `backend/.env` and set:

- `NODE_ENV` - `development` or `production`
- `PORT` - backend port, defaults to `5000`
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - secret used to sign JWTs
- `JWT_EXPIRES_IN` - token lifetime, for example `7d`
- `CLIENT_URL` - allowed frontend origin. For multiple origins, use a comma-separated list.

### Frontend: `frontend/.env`

Copy `frontend/.env.example` to `frontend/.env` and set:

- `VITE_API_BASE_URL` - API base URL, for example `http://localhost:5000/api`

## Local Development

1. Install dependencies:
   ```bash
   npm run install:all
   ```
2. Create env files:
   - `backend/.env` from `backend/.env.example`
   - `frontend/.env` from `frontend/.env.example`
3. Start the backend:
   ```bash
   npm run dev:backend
   ```
4. Start the frontend in another terminal:
   ```bash
   npm run dev:frontend
   ```
5. Open `http://localhost:5173`

## Build And Start

Build the frontend:

```bash
npm run build
```

Start the production server:

```bash
npm start
```

In production, the Express app serves the compiled frontend from `frontend/dist`.

## Render Deployment

This repo is prepared for a single Render web service deployment.

### Option 1: Use `render.yaml`

1. Push the repository to GitHub.
2. In Render, create a new Blueprint instance from the repo.
3. Set the required secret values in Render:
   - `CLIENT_URL`
   - `MONGODB_URI`
   - `JWT_SECRET`
4. Deploy.

Recommended production values:

- `NODE_ENV=production`
- `CLIENT_URL=https://<your-render-service>.onrender.com`
- `JWT_EXPIRES_IN=7d`

### Option 2: Manual Web Service Setup

- Build Command: `npm install && npm run build`
- Start Command: `npm start`
- Root Directory: leave empty

Set these environment variables in Render:

- `NODE_ENV=production`
- `CLIENT_URL=https://<your-render-service>.onrender.com`
- `MONGODB_URI=<your-mongodb-connection-string>`
- `JWT_SECRET=<your-secret>`
- `JWT_EXPIRES_IN=7d`

## Deployment Notes

- The frontend stores the JWT in `localStorage` and sends it in the `Authorization` header.
- CORS allows the origin configured in `CLIENT_URL`. Multiple origins can be supplied as a comma-separated list.
- Render should expose the backend using `PORT`, which the server already reads from the environment.
