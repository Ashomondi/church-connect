# Church Connect

Church Connect is a centralized, multi-branch church management and communication platform.

## Architecture

- `frontend/` — React, Vite, JavaScript, Tailwind CSS, React Router, Axios, and FullCalendar
- `backend/` — modular Go REST API using Chi and PostgreSQL
- `backend/migrations/` — PostgreSQL schema migrations
- `docker-compose.yml` — local PostgreSQL and backend services
- `docs/` — architectural documentation

## Prerequisites

- Node.js 20+
- Go 1.23+
- Docker Desktop or Docker Engine with Compose
- PostgreSQL 16 if not using Docker

## Start with Docker

```bash
cd /home/ashomondi/church-connect
docker compose up --build
```

The API health endpoint will be available at `http://localhost:8080/health`.

## Start the frontend

```bash
cd /home/ashomondi/church-connect/frontend
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`.

## Start the backend locally

```bash
cd /home/ashomondi/church-connect/backend
cp .env.example .env
# Export variables from .env in your shell or use your preferred process manager.
go mod tidy
go run ./cmd/api
```

## API routes

- `GET /health`
- `/api/v1/auth`
- `/api/v1/users`
- `/api/v1/branches`
- `/api/v1/events`
- `/api/v1/sermons`
- `/api/v1/announcements`
- `/api/v1/integrations/facebook`

Admin routes and branch-level authorization require JWT implementation. Facebook access tokens must remain only on the backend.

## Database migration

With Docker Compose, migrations under `backend/migrations` run automatically when PostgreSQL initializes. For an existing database, apply migrations using PostgreSQL tooling:

```bash
psql "$DATABASE_URL" -f backend/migrations/001_initial_schema.sql
```

## Verification

```bash
cd frontend && npm run lint && npm run build
cd ../backend && gofmt -w ./ && go mod tidy && go test ./...
```
