# Planning and Acceptance Criteria

Traceable plan for the Project Tracker AI-assisted exercise, with explicit "done when" checks per phase.

## Phase overview

| Phase | Dates | Focus | Done when |
|-------|-------|-------|-----------|
| 1 — Foundation | Jul 15–16 | Monorepo, DB, auth, users | `npm run dev` works; migrations applied; auth unit tests pass |
| 2 — Frontend shell | Jul 17 | Layout, components, theme | Responsive layout; no API calls; Storybook-level components exist |
| 3 — Core features | Jul 18 | Dashboard, projects, tasks, search | CRUD works end-to-end; React Query wired; filters debounced |
| 4 — Polish & UX | Jul 19 | Profile modal, toasts, bug fixes | All mutations show toast; reported bugs resolved |
| 5 — Testing | Jul 21 | Unit, integration, E2E, CI | `npm test` green; CI workflow committed |
| 6 — Operations & docs | Jul 22 | DB setup, documentation, reflection | README runnable from cold start; docs index complete |

## Assumptions (documented)

1. **Login-only UI** — Register API exists; registration UI deferred to reduce scope.
2. **PostgreSQL required** — Local dev uses Docker or Homebrew Postgres; documented in README and `scripts/setup-dev.sh`.
3. **Single-tenant** — No multi-org support; ADMIN vs MEMBER roles only.
4. **Manual API docs** — OpenAPI generation deferred; `docs/api.md` maintained manually until auto-gen added.
5. **Shared validators** — Frontend forms and backend middleware use identical Zod schemas from `@project-tracker/shared`.

## Acceptance criteria by domain

### Authentication

- [x] Register, login, logout, refresh, profile endpoints implemented
- [x] JWT access token (15 min) + httpOnly refresh cookie (7 days) with rotation
- [x] Passwords hashed with bcrypt; never returned in responses
- [x] Protected routes return 401 without valid token
- [x] E2E: login, protected routes, logout

### Projects

- [x] CRUD with pagination, search, sort, status filter
- [x] Member management (add/remove)
- [x] MEMBER scoped to own projects; ADMIN sees all
- [x] Optimistic updates on list mutations

### Tasks

- [x] CRUD within project context
- [x] Status workflow: TODO → IN_PROGRESS → REVIEW → DONE
- [x] Assignee, priority, due date
- [x] Comments on tasks

### Dashboard

- [x] Aggregated stats (projects, tasks, members)
- [x] Four chart types via Recharts
- [x] Recent activity and upcoming deadlines

### Cross-layer contracts

- [x] Shared Zod schemas for all mutation payloads
- [x] Contract tests in `packages/shared/src/__tests__/contract.test.ts`
- [x] Integration tests verify API accepts/rejects same payloads as frontend validators

## Edge cases considered

| Scenario | Handling |
|----------|----------|
| Duplicate email on register | 409 Conflict |
| Invalid/expired JWT | 401 Unauthorized |
| Non-member accessing project | 403 Forbidden |
| Empty/whitespace comment | 422 Validation (shared schema `.trim().min(1)`) |
| Pagination beyond range | Empty items array, valid meta |
| DB unavailable at startup | Prisma connection error surfaced in logs |

## Out of scope (explicit)

- User registration UI
- OpenAPI/Swagger auto-generation
- Real-time WebSocket updates
- File attachments on tasks
- Production cloud deployment workflow
