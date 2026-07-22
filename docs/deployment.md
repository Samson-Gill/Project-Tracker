# Deployment

## Overview

Project Tracker can be deployed using Docker Compose for local/staging environments. Production deployment requires additional configuration for secrets, HTTPS, and database hosting.

## Docker Compose (Recommended for Local/Staging)

### Full stack

```bash
# Build and start all services
docker compose up --build

# Run in background
docker compose up --build -d
```

### Services

| Service | Image/Build | Port | Description |
|---------|-------------|------|-------------|
| `postgres` | `postgres:16-alpine` | 5432 | PostgreSQL database with persistent volume |
| `backend` | `apps/backend/Dockerfile` | 4000 | Express API server |
| `frontend` | `apps/frontend/Dockerfile` | 3000 | Next.js application |

### Database only (for local development)

```bash
docker compose up postgres -d
```

Then run the backend and frontend locally with `npm run dev`.

## Dockerfiles

### Backend (`apps/backend/Dockerfile`)

Multi-stage build:
1. **deps** — Install production dependencies
2. **builder** — Compile TypeScript, generate Prisma client
3. **runner** — Minimal production image

Exposes port `4000`.

### Frontend (`apps/frontend/Dockerfile`)

Multi-stage build:
1. **deps** — Install dependencies
2. **builder** — Build Next.js with `output: 'standalone'`
3. **runner** — Minimal image running as non-root `nextjs` user

Exposes port `3000`.

## Production Deployment Checklist

### 1. Environment variables

Set production values (see [Environment Variables](environment-variables.md)):

- [ ] `NODE_ENV=production`
- [ ] `DATABASE_URL` — Production PostgreSQL connection string
- [ ] `JWT_SECRET` — Strong random secret (32+ chars)
- [ ] `JWT_REFRESH_SECRET` — Different strong random secret
- [ ] `COOKIE_SECURE=true`
- [ ] `CORS_ORIGIN` — Your frontend domain (e.g. `https://app.example.com`)
- [ ] `NEXT_PUBLIC_API_URL` — Your API domain (e.g. `https://api.example.com`)

### 2. Database

```bash
# Apply migrations to production database
DATABASE_URL=<production-url> npm run db:migrate:deploy
```

Do **not** run `db:seed` in production unless intentionally bootstrapping a new environment.

### 3. Build

```bash
npm run build
```

This builds shared → backend → frontend in order.

### 4. Start services

```bash
# Backend
npm run start -w @project-tracker/backend

# Frontend
npm run start -w @project-tracker/frontend
```

## CI/CD

GitHub Actions CI runs on every push/PR to `main` (`.github/workflows/ci.yml`):

| Job | What it does |
|-----|-------------|
| `unit-tests` | Backend unit + frontend tests (no database) |
| `integration-tests` | Postgres 16 service, migrations, Supertest integration tests |
| `e2e-tests` | Postgres, migrations, seed, Playwright browser tests |

### CI environment

```yaml
TEST_DATABASE_URL: postgresql://project_tracker:project_tracker_password@localhost:5432/project_tracker_test
JWT_SECRET: test-jwt-secret-must-be-at-least-32-characters-long
JWT_REFRESH_SECRET: test-refresh-secret-must-be-at-least-32-chars
```

E2E tests upload Playwright reports as artifacts (retained 14 days).

## Production Architecture (Recommended)

```
                    ┌─────────────┐
                    │   CDN /     │
                    │   Reverse   │
                    │   Proxy     │
                    │  (nginx /   │
                    │   Caddy)    │
                    └──────┬──────┘
                           │
              ┌────────────┼────────────┐
              │                         │
              ▼                         ▼
     ┌────────────────┐       ┌────────────────┐
     │   Frontend     │       │    Backend     │
     │   (Next.js)    │       │   (Express)    │
     │   Port 3000    │       │   Port 4000    │
     └────────────────┘       └───────┬────────┘
                                      │
                                      ▼
                             ┌────────────────┐
                             │   PostgreSQL   │
                             │   (managed)    │
                             └────────────────┘
```

### Recommendations

- **Database** — Use a managed PostgreSQL service (AWS RDS, Supabase, Neon, etc.)
- **HTTPS** — Terminate TLS at a reverse proxy; set `COOKIE_SECURE=true`
- **Secrets** — Store in a secrets manager (AWS Secrets Manager, Vault, etc.)
- **Frontend** — Deploy Next.js standalone output to any container platform
- **Backend** — Deploy as a container or Node.js process behind the proxy
- **Health checks** — Monitor `GET /health` for uptime and database connectivity

## Environment-Specific Configuration

### Docker Compose production overrides

Create a `docker-compose.prod.yml` for production-specific settings:

```yaml
services:
  backend:
    environment:
      NODE_ENV: production
      COOKIE_SECURE: "true"
      CORS_ORIGIN: https://your-domain.com
  frontend:
    environment:
      NEXT_PUBLIC_API_URL: https://api.your-domain.com
```

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up --build -d
```

### Reverse proxy example (nginx)

```nginx
server {
    listen 443 ssl;
    server_name app.example.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}

server {
    listen 443 ssl;
    server_name api.example.com;

    location / {
        proxy_pass http://localhost:4000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## Monitoring

- **Health endpoint** — `GET /health` returns uptime and database status
- **Logs** — Backend uses structured logging via `apps/backend/src/utils/logger.ts`
- **Rate limiting** — Configured via `RATE_LIMIT_WINDOW_MS` and `RATE_LIMIT_MAX`

## Rollback

1. Revert to the previous Docker image or deployment artifact
2. If a migration was applied, create a reverse migration or restore from backup
3. Verify health endpoint and run smoke tests
