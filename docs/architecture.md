# Architecture

## Overview

Project Tracker is an npm workspaces monorepo with three packages:

```
┌─────────────────────────────────────────────────────────────┐
│                        Client (Browser)                      │
│              Next.js 15 App Router + React 19                │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTP (Axios, withCredentials)
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                    Express API (Port 4000)                   │
│   Controllers → Services → Repositories → Prisma Client      │
└──────────────────────────┬──────────────────────────────────┘
                           │ SQL
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                   PostgreSQL 16 (Port 5432)                  │
└─────────────────────────────────────────────────────────────┘

        ┌──────────────────────────────────┐
        │   @project-tracker/shared        │
        │   Types · Validators · Constants │
        └──────────────────────────────────┘
              ▲                    ▲
              │                    │
         Frontend              Backend
```

## Backend Architecture

The backend follows a layered architecture:

| Layer | Responsibility | Location |
|-------|---------------|----------|
| Routes | HTTP routing, middleware composition | `apps/backend/src/routes/` |
| Controllers | Request/response handling | `apps/backend/src/controllers/` |
| Services | Business logic, authorization rules | `apps/backend/src/services/` |
| Repositories | Prisma data access | `apps/backend/src/repositories/` |
| Middlewares | Auth, validation, error handling | `apps/backend/src/middlewares/` |

### Request lifecycle

```
HTTP Request
    │
    ▼
Helmet / CORS / Rate Limit / Compression
    │
    ▼
Route Handler
    │
    ▼
authenticate (if protected) ──► authorize (if role-restricted)
    │
    ▼
validate (Zod schema)
    │
    ▼
Controller ──► Service ──► Repository ──► Prisma ──► PostgreSQL
    │
    ▼
Standardized JSON Response { success, data, message, error }
```

### API versioning

All REST endpoints are versioned under `/api/v1`. The version constant is defined in `@project-tracker/shared`.

## Frontend Architecture

The frontend uses Next.js App Router with feature-based modules:

| Layer | Responsibility | Location |
|-------|---------------|----------|
| App Router | Pages, layouts, route groups | `apps/frontend/src/app/` |
| Features | Business logic per domain | `apps/frontend/src/features/` |
| Components | Reusable UI primitives | `apps/frontend/src/components/` |
| Services | API client (Axios) | `apps/frontend/src/services/` |
| Store | Client state (Zustand) | `apps/frontend/src/store/` |

### Data fetching

- **Server state** — TanStack React Query for API data, caching, and mutations
- **Client state** — Zustand for auth token and user session persistence
- **Forms** — React Hook Form with Zod validation (shared schemas where applicable)

### Route groups

| Group | Path prefix | Guard |
|-------|-------------|-------|
| Auth | `/login` | `GuestGuard` — redirects authenticated users |
| Dashboard | `/`, `/projects`, `/profile`, `/settings` | `AuthGuard` — redirects unauthenticated users |

## Authentication Flow

```
┌──────────┐    POST /auth/login     ┌──────────┐
│  Client  │ ──────────────────────► │  Backend │
│          │ ◄────────────────────── │          │
└──────────┘   accessToken (body)     └──────────┘
               refreshToken (httpOnly cookie)

┌──────────┐   Authorization: Bearer  ┌──────────┐
│  Client  │ ─────────────────────────► │  Backend │
│          │ ◄───────────────────────── │          │
└──────────┘   Protected resource       └──────────┘

On 401:
┌──────────┐   POST /auth/refresh      ┌──────────┐
│  Client  │ ────────────────────────► │  Backend │
│ (Axios   │ ◄─────────────────────── │          │
│ interceptor)  new accessToken       └──────────┘
```

### Token strategy

| Token | Storage | Lifetime | Purpose |
|-------|---------|----------|---------|
| Access token | Zustand + localStorage | 15 minutes (configurable) | API authorization header |
| Refresh token | httpOnly cookie | 7 days (configurable) | Silent token renewal |

Refresh tokens are opaque, SHA-hashed in the database, and rotated on each refresh request.

## Authorization Model

| Role | Scope |
|------|-------|
| **ADMIN** | Full access to all users, projects, tasks, and dashboard data |
| **MEMBER** | Access limited to projects they created or are a member of |

Project-level operations (tasks, comments, members) require membership or admin role.

## Shared Package

`@project-tracker/shared` provides:

- **Types** — `SafeUser`, `SafeProject`, `SafeTask`, `DashboardResponse`, `ApiResponse`, etc.
- **Validators** — Zod schemas used by both backend validation middleware and frontend forms
- **Constants** — HTTP status codes, pagination defaults, API version

This ensures a single source of truth for request/response contracts.

## Database Layer

- **ORM** — Prisma 6 with PostgreSQL 16
- **Schema** — `apps/backend/src/prisma/schema.prisma`
- **Migrations** — Version-controlled SQL in `apps/backend/src/prisma/migrations/`
- **Seed** — `apps/backend/src/prisma/seed.ts`

See [Database](database.md) for the full schema reference.

## Testing Architecture

| Layer | Tool | Scope |
|-------|------|-------|
| Backend unit | Jest | Services, repositories (mocked), middleware, validators |
| Backend integration | Jest + Supertest | Full HTTP request/response against test database |
| Frontend unit | Vitest + RTL | Components, hooks, forms, utilities |
| End-to-end | Playwright | Full user flows in browser |

CI runs all three layers on every push/PR to `main`. See [TESTING.md](../TESTING.md).

## Security Measures

- Password hashing with bcrypt (12 rounds)
- JWT access tokens with short expiry
- Refresh token rotation with database revocation
- Helmet security headers
- CORS restricted to configured origin
- Rate limiting (100 requests per 15 minutes by default)
- Input validation via Zod on all endpoints
- Passwords never returned in API responses

## Key Design Decisions

1. **Monorepo with shared validators** — Prevents frontend/backend validation drift
2. **Repository pattern** — Isolates Prisma queries from business logic for testability
3. **Feature-based frontend modules** — Co-locates components, hooks, and services per domain
4. **httpOnly refresh cookies** — Mitigates XSS token theft while keeping access tokens in memory/storage for API calls
5. **Standardized API envelope** — Consistent `{ success, data, error }` response shape across all endpoints
