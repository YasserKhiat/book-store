# Book Store Platform

Production-ready full-stack bookstore built with React, Express, and MongoDB, including JWT auth, OAuth (Google + Discord), role-based authorization, file uploads, and containerized deployment.

## Overview

This project provides:

- Secure API with JWT and role middleware
- OAuth login via Google and Discord
- Admin and client roles
- Books, categories, orders, and clients CRUD flows
- Responsive React dashboard UI
- Dockerized deployment for frontend, backend, and MongoDB with persistent data

## Tech Stack

- Frontend: React, Vite, Tailwind CSS, Axios, React Router
- Backend: Node.js, Express, Mongoose, Passport
- Database: MongoDB 7
- Runtime: Docker + Docker Compose
- Reverse Proxy: Nginx (frontend container)

## Repository Structure

- backend: API application, auth, models, middleware
- frontend: React SPA and UI components
- docker-compose.yml: orchestrates mongodb, backend, frontend

## Quick Start (Docker)

Prerequisites:

- Docker Desktop (or Docker Engine + Compose plugin)

Steps:

1. Create backend environment file:

```bash
cp backend/.env.example backend/.env
```

2. Fill OAuth credentials in backend/.env.

3. Start everything:

```bash
docker compose up --build
```

Services:

- Frontend: http://localhost:5173
- Backend API: http://localhost:4000
- MongoDB: mongodb://localhost:27017

MongoDB data is persisted in the named volume mongodb_data.

## Local Development (Optional)

Backend:

```bash
cd backend
npm install
npm run dev
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Vite proxies /api, /auth, and /uploads to the backend in dev mode.

## Environment Variables

Backend (backend/.env):

- PORT: API port (default 4000)
- MONGO_URI: MongoDB connection string
- JWT_SECRET: JWT signing secret
- JWT_EXPIRES_IN: JWT expiry (for example 7d)
- SESSION_SECRET: session signing secret
- FRONTEND_URL: allowed CORS origin(s), comma-separated
- BACKEND_URL: public backend URL used in OAuth callback construction
- GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_CALLBACK_URL
- DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET, DISCORD_CALLBACK_URL
- FACEBOOK_CLIENT_ID, FACEBOOK_CLIENT_SECRET, FACEBOOK_CALLBACK_URL

Frontend (frontend/.env for local overrides):

- VITE_API_BASE_URL (default /api)
- VITE_OAUTH_BASE_URL (default empty, uses same-origin /auth)

## OAuth Notes

Google and Discord OAuth callbacks must match backend/.env exactly:

- Google callback: http://localhost:4000/auth/google/callback
- Discord callback: http://localhost:4000/auth/discord/callback

Discord email fallback behavior:

- If Discord does not provide email, backend creates fallback address: <discord_id>@discord.local

## Security & Production Hardening

- Helmet security headers enabled
- API rate limiting enabled
- CORS allowlist controlled by FRONTEND_URL
- JWT auth guard on protected routes
- Admin role checks for privileged actions
- Session cookies configured with secure mode in production
- Dockerized frontend served by Nginx

## Docker Details

- frontend Dockerfile: multi-stage (build with Node, serve with Nginx)
- backend Dockerfile: production dependencies only
- MongoDB: named volume for persistence
- Inter-service communication uses Docker network (service names)

## Quality & Repository Hygiene

- Root .gitignore added for env files, node_modules, build outputs, uploads
- Backend and frontend .dockerignore optimized for faster/cleaner image builds
- Secrets removed from tracked example env files

## API Overview

- Auth: /api/auth/* and OAuth: /auth/*
- Clients: /api/clients
- Categories: /api/categories
- Books: /api/books
- Orders: /api/orders

## Default Seed Credentials

- Admin: admin@bookstore.local / Admin123!
- Client: client@bookstore.local / Client123!

## Known Deployment Notes

- If docker compose up --build fails with a port bind error, another local process is already using that port (typically 4000, 5173, or 27017). Stop the conflicting process and retry.

## Next Engineering Steps

- Extend controllers/services refactor to all route modules
- Add automated tests (unit + integration)
- Add CI pipeline (lint, build, test, image build)
