# Troubleshooting

Common issues and solutions when developing or running Project Tracker.

---

## Database Connection

### `Can't reach database server at localhost:5432`

**Cause:** PostgreSQL is not running.

**Fix:**

```bash
# Start PostgreSQL via Docker
docker compose up postgres -d

# Verify it's running
docker compose ps
```

If using local PostgreSQL, ensure the service is started and `DATABASE_URL` in `.env` matches your configuration.

### `Database does not exist`

**Cause:** The database referenced in `DATABASE_URL` hasn't been created.

**Fix:**

```bash
# With Docker Compose (creates DB automatically)
docker compose up postgres -d

# Or create manually
docker exec -it project-tracker-postgres psql -U project_tracker \
  -c "CREATE DATABASE project_tracker;"
```

### `P1001: Can't reach database server`

**Cause:** Wrong host, port, or credentials in `DATABASE_URL`.

**Fix:** Verify `.env` matches your PostgreSQL setup:

```
DATABASE_URL=postgresql://project_tracker:project_tracker_password@localhost:5432/project_tracker
```

---

## Authentication

### `Invalid email or password`

**Cause:** No users in the database, or wrong credentials.

**Fix:**

```bash
# Seed the database with default users
npm run db:seed
```

Then log in with `admin@projecttracker.com` / `Password123!`.

### `Unauthorized` on API requests

**Cause:** Missing, expired, or invalid access token.

**Fix:**
1. Log in again to get a fresh token
2. Check that the Axios client sends `Authorization: Bearer <token>`
3. Verify `JWT_SECRET` hasn't changed (invalidates all tokens)
4. Check browser cookies are enabled (needed for refresh token)

### Token refresh fails silently

**Cause:** Refresh token cookie not sent or expired.

**Fix:**
1. Ensure `withCredentials: true` in Axios config
2. Check `CORS_ORIGIN` matches your frontend URL exactly
3. In production, ensure `COOKIE_SECURE=true` only when using HTTPS
4. Log out and log in again to get a new refresh token

---

## Environment Variables

### `Invalid environment variables` on startup

**Cause:** Missing or invalid env vars.

**Fix:**

```bash
cp .env.example .env
```

Ensure `JWT_SECRET` and `JWT_REFRESH_SECRET` are at least 32 characters.

### Frontend can't reach API

**Cause:** Wrong `NEXT_PUBLIC_API_URL`.

**Fix:** Set in `.env`:

```
NEXT_PUBLIC_API_URL=http://localhost:4000
```

Restart the frontend dev server after changing this variable.

---

## Prisma / Migrations

### `Prisma Client not generated`

**Fix:**

```bash
npm run db:generate
```

### Migration drift or failed migration

**Fix:**

```bash
# Check status
npx prisma migrate status -w @project-tracker/backend

# Reset (destructive — drops all data)
npx prisma migrate reset -w @project-tracker/backend
```

See [Migration Guide](migrations.md) for details.

### `db:push` vs `db:migrate` confusion

- **`db:push`** — Syncs schema directly, no migration files. For prototyping only.
- **`db:migrate`** — Creates versioned migration files. Use for all committed changes.

---

## Frontend

### CSS not loading / styles not visible

**Cause:** Incorrect CSS import path or Tailwind config.

**Fix:** Ensure `globals.css` is imported in `apps/frontend/src/app/layout.tsx` and Tailwind content paths include all source directories.

### `useRouter` / `use client` error

**Cause:** React hook used in a Server Component.

**Fix:** Add `"use client"` directive at the top of the file using hooks.

### Loading chunk failed (timeout)

**Cause:** Stale Next.js build cache or dev server issue.

**Fix:**

```bash
# Clear Next.js cache
rm -rf apps/frontend/.next

# Restart dev server
npm run dev
```

### Comment posting fails

**Cause:** Usually a validation error or missing project/task access.

**Fix:**
1. Check browser network tab for the API error response
2. Ensure you're a member of the project containing the task
3. Verify the comment message is not empty (1–5000 chars)

---

## Docker

### Port already in use

**Fix:**

```bash
# Find process using the port
lsof -i :5432   # or :3000, :4000

# Stop conflicting containers
docker compose down
```

### Backend container can't connect to postgres

**Cause:** Backend starts before postgres is healthy.

**Fix:** Docker Compose already includes a health check. If issues persist:

```bash
docker compose down
docker compose up --build
```

In Docker, the backend uses `postgres` as the hostname (not `localhost`).

---

## Testing

### Integration tests fail with database errors

**Fix:**

```bash
# Create test database
docker exec -it project-tracker-postgres psql -U project_tracker \
  -c "CREATE DATABASE project_tracker_test;"

# Apply migrations
TEST_DATABASE_URL=postgresql://project_tracker:project_tracker_password@localhost:5432/project_tracker_test \
  npm run db:migrate:deploy -w @project-tracker/backend
```

### E2E tests fail on login

**Cause:** Database not seeded.

**Fix:**

```bash
npm run db:seed
```

### Playwright browser not installed

**Fix:**

```bash
npx playwright install --with-deps chromium
```

---

## Build

### `Cannot find module '@project-tracker/shared'`

**Cause:** Shared package not built.

**Fix:**

```bash
npm run build -w @project-tracker/shared
# Or reinstall (postinstall builds shared automatically)
npm install
```

### TypeScript errors after schema change

**Fix:**

```bash
npm run db:generate
npm run build -w @project-tracker/shared
```

---

## Getting Help

1. Check the [API Reference](api.md) for endpoint details
2. Review [Environment Variables](environment-variables.md) for configuration
3. See [TESTING.md](../TESTING.md) for test-specific issues
4. Check server logs for detailed error messages
5. Use `npm run db:studio` to inspect database state visually
