# Testing Guide

This document describes how to run the Project Tracker test suites locally and in CI.

## Prerequisites

- Node.js 20+
- PostgreSQL 16 (Docker recommended)
- Dependencies installed: `npm install`

## Test Database Setup

Integration and E2E tests require PostgreSQL. For first-time setup, run from the repo root:

```bash
npm run setup
```

This installs dependencies, migrates, and seeds the main database. For integration tests, also create a dedicated test database:

### Using Docker

```bash
docker compose up -d postgres
```

### Create a dedicated test database (recommended for integration tests)

```bash
docker exec -it project-tracker-postgres psql -U project_tracker -c "CREATE DATABASE project_tracker_test;"
```

Run migrations against the test database:

```bash
TEST_DATABASE_URL=postgresql://project_tracker:project_tracker_password@localhost:5432/project_tracker_test \
  npm run db:migrate:deploy -w @project-tracker/backend
```

For E2E tests, seed the main database:

```bash
npm run db:seed -w @project-tracker/backend
```

Copy `.env.test.example` and set `TEST_DATABASE_URL` if needed.

---

## Cross-layer contract tests

Location: `packages/shared/src/__tests__/contract.test.ts`

Verifies frontend form payloads and backend API validation use the same shared Zod schemas. Prevents FE/BE field-name drift (e.g. comment `message` vs `content` bug).

```bash
npm run test -w @project-tracker/shared
```

Integration-level contract tests: `apps/backend/src/test/integration/crossLayerContracts.integration.test.ts`

---

Location: `apps/backend/src/`

### Unit tests

Covers validators, middleware, services, utilities, and repository layer (mocked Prisma).

```bash
npm run test:unit -w @project-tracker/backend
```

Watch mode:

```bash
npm run test:watch -w @project-tracker/backend
```

Coverage:

```bash
npm run test:coverage -w @project-tracker/backend
```

### Integration tests (Supertest)

Location: `apps/backend/src/test/integration/`

Requires a running PostgreSQL instance and migrated test database.

```bash
npm run test:integration -w @project-tracker/backend
```

---

## Frontend Tests (Vitest + React Testing Library)

Location: `apps/frontend/src/`

Covers components, forms, validation, hooks, and utilities.

```bash
npm run test -w @project-tracker/frontend
```

Watch mode:

```bash
npm run test:watch -w @project-tracker/frontend
```

Coverage:

```bash
npm run test:coverage -w @project-tracker/frontend
```

---

## End-to-End Tests (Playwright)

Location: `e2e/`

Playwright starts the backend and frontend dev servers automatically (unless already running).

### Install browsers (first time)

```bash
npx playwright install chromium
```

### Run E2E tests

Ensure PostgreSQL is running and the database is migrated + seeded:

```bash
npm run db:migrate:deploy -w @project-tracker/backend
npm run db:seed -w @project-tracker/backend
npm run test:e2e
```

### Interactive UI mode

```bash
npm run test:e2e:ui
```

### View HTML report

After a test run:

```bash
npm run test:e2e:report
```

Reports are written to `playwright-report/`.

### E2E coverage

1. User Registration (via API — no registration UI yet)
2. User Login
3. Protected Routes
4. Create Project
5. Edit Project
6. Delete Project
7. Create Task
8. Update Task Status
9. Add Comment
10. Logout

---

## Run All Tests

From the repository root:

```bash
# Unit + integration + frontend (requires test DB for integration)
npm test
```

Run everything including E2E:

```bash
npm run db:migrate:deploy -w @project-tracker/backend
npm run db:seed -w @project-tracker/backend
npm test && npm run test:e2e
```

---

## CI

GitHub Actions workflow (`.github/workflows/ci.yml`) runs:

1. **unit-tests** — backend unit + frontend tests (no database)
2. **integration-tests** — Supertest API tests with PostgreSQL service
3. **e2e-tests** — Playwright with migrated + seeded database; uploads HTML report artifact

---

## Test Utilities

| Path | Purpose |
|------|---------|
| `apps/backend/src/test/setup.ts` | Jest environment configuration |
| `apps/backend/src/test/helpers/` | DB helpers, fixtures, Supertest utilities |
| `apps/frontend/src/test/setup.ts` | Vitest + Testing Library setup |
| `apps/frontend/src/test/test-utils.tsx` | Custom render with React Query |
| `e2e/fixtures/` | Playwright auth fixtures and test data |
