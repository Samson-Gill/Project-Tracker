# Environment Variables

All environment variables are loaded from the root `.env` file. The backend validates required variables at startup using Zod (`apps/backend/src/config/env.ts`). Invalid configuration causes the server to exit with an error.

## Setup

```bash
cp .env.example .env
```

For testing:

```bash
cp .env.test.example .env.test
```

## Variables Reference

### Database

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `POSTGRES_USER` | No* | `project_tracker` | PostgreSQL username (Docker Compose) |
| `POSTGRES_PASSWORD` | No* | `project_tracker_password` | PostgreSQL password (Docker Compose) |
| `POSTGRES_DB` | No* | `project_tracker` | PostgreSQL database name (Docker Compose) |
| `DATABASE_URL` | **Yes** | — | Full PostgreSQL connection string for Prisma |

\*Used by Docker Compose; `DATABASE_URL` is the variable Prisma reads directly.

**Example:**

```
DATABASE_URL=postgresql://project_tracker:project_tracker_password@localhost:5432/project_tracker
```

### Backend

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `NODE_ENV` | No | `development` | `development`, `production`, or `test` |
| `PORT` | No | `4000` | Backend server port |
| `JWT_SECRET` | **Yes** | — | Access token signing secret (min 32 chars) |
| `JWT_EXPIRES_IN` | No | `15m` | Access token lifetime (e.g. `15m`, `1h`) |
| `JWT_REFRESH_SECRET` | **Yes** | — | Refresh token hashing secret (min 32 chars) |
| `JWT_REFRESH_EXPIRES_IN` | No | `7d` | Refresh token lifetime |
| `REFRESH_TOKEN_COOKIE_NAME` | No | `refreshToken` | httpOnly cookie name |
| `COOKIE_SECURE` | No | `false` | Set `true` in production (HTTPS only) |
| `CORS_ORIGIN` | No | `http://localhost:3000` | Allowed frontend origin |
| `RATE_LIMIT_WINDOW_MS` | No | `900000` | Rate limit window (15 minutes) |
| `RATE_LIMIT_MAX` | No | `100` | Max requests per window per IP |

### Frontend

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `NEXT_PUBLIC_API_URL` | No | `http://localhost:4000` | Backend API base URL (exposed to browser) |

### Test-only

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `TEST_DATABASE_URL` | For integration tests | — | Separate test database connection string |
| `PLAYWRIGHT_BASE_URL` | For E2E tests | `http://localhost:3000` | Frontend URL for Playwright |
| `PLAYWRIGHT_API_URL` | For E2E tests | `http://localhost:4000` | Backend URL for Playwright |
| `CI` | Auto-set in CI | — | Set to `true` in GitHub Actions |

## Environment by Context

### Local Development

```env
NODE_ENV=development
PORT=4000
DATABASE_URL=postgresql://project_tracker:project_tracker_password@localhost:5432/project_tracker
JWT_SECRET=change-me-to-a-secure-random-string-at-least-32-chars
JWT_REFRESH_SECRET=change-me-to-another-secure-random-string-32-chars
COOKIE_SECURE=false
CORS_ORIGIN=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:4000
```

### Production

```env
NODE_ENV=production
PORT=4000
DATABASE_URL=postgresql://user:password@db-host:5432/project_tracker
JWT_SECRET=<strong-random-secret-32+-chars>
JWT_REFRESH_SECRET=<different-strong-random-secret-32+-chars>
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
COOKIE_SECURE=true
CORS_ORIGIN=https://your-frontend-domain.com
NEXT_PUBLIC_API_URL=https://your-api-domain.com
RATE_LIMIT_MAX=100
```

### CI / Testing

```env
TEST_DATABASE_URL=postgresql://project_tracker:project_tracker_password@localhost:5432/project_tracker_test
JWT_SECRET=test-jwt-secret-must-be-at-least-32-characters-long
JWT_REFRESH_SECRET=test-refresh-secret-must-be-at-least-32-chars
CORS_ORIGIN=http://localhost:3000
PLAYWRIGHT_BASE_URL=http://localhost:3000
PLAYWRIGHT_API_URL=http://localhost:4000
```

## Generating Secrets

Generate secure random secrets for production:

```bash
# macOS / Linux
openssl rand -base64 48
```

Use a different secret for `JWT_SECRET` and `JWT_REFRESH_SECRET`.

## Validation

The backend validates all environment variables at startup. If validation fails, you'll see output like:

```
Invalid environment variables:
{
  JWT_SECRET: [ 'JWT_SECRET must be at least 32 characters' ],
  DATABASE_URL: [ 'DATABASE_URL is required' ]
}
```

Fix the listed variables in `.env` and restart the server.

## Security Notes

- Never commit `.env` files to version control
- Use strong, unique secrets in production
- Set `COOKIE_SECURE=true` when serving over HTTPS
- Restrict `CORS_ORIGIN` to your actual frontend domain
- Rotate `JWT_SECRET` and `JWT_REFRESH_SECRET` if compromised (invalidates all sessions)
