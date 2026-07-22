# AI Prompt History

This document records the chronological history of AI-assisted development sessions used to build Project Tracker. Prompts are summarized from Cursor agent transcripts.

---

## Phase 1: Foundation (Jul 15–16, 2026)

### Session: Monorepo Scaffolding
**Date:** Jul 15, 2026

**Prompt:**
> Scaffold a production-ready full-stack Project Tracker monorepo with Next.js frontend, Express backend, shared package, Docker, and Prisma. No business logic — architecture only.

**Outcome:**
- Created npm workspaces monorepo (`apps/frontend`, `apps/backend`, `packages/shared`)
- Configured Next.js 15, Express, Tailwind, shadcn/ui, Prisma
- Set up Docker Compose, `.env.example`, health endpoint
- Established folder structure and development scripts

---

### Session: Database Layer
**Date:** Jul 16, 2026

**Prompt:**
> Design and implement the complete database layer. Create Prisma models: User, Project, ProjectMember, Task, Comment. Create enums for roles, statuses, and priorities. Add indexes, relations, seed data, and migrations. No APIs or frontend.

**Outcome:**
- Prisma schema with 5 models and 4 enums
- Initial migration (`20260716055155_init`)
- Seed script with 4 users, 5 projects, 20 tasks, 15 comments
- Database documentation

---

### Session: Authentication
**Date:** Jul 16, 2026

**Prompt:**
> Implement production-ready authentication: Register, Login, Logout, Get Profile, Refresh Token. Use JWT, bcrypt, Zod. Password hashing, role-based authorization, middleware, validation, unit tests. Backend only.

**Outcome:**
- Auth service with JWT access tokens and refresh token rotation
- `authenticate` and `authorize` middleware
- Refresh tokens table migration (`20260716084423_add_refresh_tokens`)
- Auth routes, controllers, and unit tests

---

### Session: User Module
**Date:** Jul 16, 2026

**Prompt:**
> Create the User module: GET/PUT/DELETE users, update profile, change password, avatar URL. Admin-only endpoints where appropriate. Add validation and tests.

**Outcome:**
- User CRUD API with role-based access
- Profile update and password change
- Shared Zod validators for user operations

---

## Phase 2: Frontend Foundation (Jul 16, 2026)

### Session: CSS and Layout Fixes
**Date:** Jul 16, 2026

**Prompts:**
- Fix `Cannot find module '@/styles/globals.css'` TypeScript error
- CSS not imported properly and not visible in browser

**Outcome:**
- Fixed CSS import path in `layout.tsx`
- Resolved Tailwind configuration

---

## Phase 3: Core Features (Jul 18, 2026)

### Session: Dashboard
**Date:** Jul 18, 2026

**Prompt:**
> Build Dashboard with cards, recent projects/tasks, statistics, upcoming deadlines, recent activity, chart placeholders. Use React Query. Connect backend.

**Outcome:**
- Dashboard API endpoint (`GET /api/v1/dashboard`)
- Dashboard service with aggregated statistics
- Frontend dashboard page with stat cards and data sections

---

### Session: Analytics & Charts
**Date:** Jul 18, 2026

**Prompt:**
> Create analytics: dashboard charts for project completion, task status, priority, monthly completed tasks, recent activity. Use Recharts. Optimize API queries.

**Outcome:**
- Recharts integration for 4 chart types
- Optimized dashboard queries
- Chart components with responsive design

---

### Session: Project Management UI
**Date:** Jul 18, 2026

**Prompt:**
> Create complete Project Management UI: list, details, create, edit, delete, members, progress bar, status badge, pagination, search, filters, optimistic updates.

**Outcome:**
- Project list page with table, filters, and pagination
- Project detail page with member management
- Create/edit dialogs with React Hook Form + Zod
- Optimistic updates via TanStack Query

---

### Session: Task Management
**Date:** Jul 18, 2026

**Prompt:**
> Create complete Task Management: table, details, CRUD, assign user, status, priority, comments, responsive, React Query, optimistic updates.

**Outcome:**
- Task table and detail views within project pages
- Status workflow (TODO → IN_PROGRESS → REVIEW → DONE)
- Task assignment, priority, and due date management
- Comment system on tasks

---

### Session: Advanced Search
**Date:** Jul 18, 2026

**Prompt:**
> Implement advanced searching: backend search/pagination/sorting/filtering. Frontend search bar, filters, debounce, URL query params, infinite loading.

**Outcome:**
- Query parameter schemas for all list endpoints
- Repository-level filtering and sorting
- Frontend debounced search with URL state sync

---

### Session: Theme & Design System
**Date:** Jul 18, 2026

**Prompt:**
> Use this color palette, buttons, components, and typography for the entire application theme.

**Outcome:**
- Custom design tokens in Tailwind config
- Typography scale (`text-body`, heading styles)
- Consistent button and component styling

---

### Session: Profile Page
**Date:** Jul 18, 2026

**Prompt:**
> Build Profile page: user info, avatar, change password, assigned projects/tasks, edit profile, validation, responsive.

**Outcome:**
- Profile page with edit form and password change
- Assigned projects and tasks sections

---

## Phase 4: Polish & UX (Jul 19, 2026)

### Session: Profile Modal
**Date:** Jul 19, 2026

**Prompt:**
> Add a modal on click of profile icon with name, email, ID, avatar, and logout button matching the shared design.

**Outcome:**
- `ProfileModal` component with user info display
- Fixed `use client` directive for logout hook

---

### Session: Toast Notifications & Loaders
**Date:** Jul 19, 2026

**Prompt:**
> Add toast notifications for success/failure on all mutations and loading indicators during API calls.

**Outcome:**
- Sonner toast integration for all CRUD operations
- Loading states on buttons and forms during mutations

---

### Session: Bug Fixes
**Date:** Jul 19, 2026

**Prompts:**
- Change password section on profile page not visible
- Comment posting error
- Loading chunk timeout on project detail page

**Outcome:**
- Fixed profile page layout for password section
- Resolved comment API validation issue
- Cleared Next.js cache for chunk loading

---

## Phase 5: Testing (Jul 21, 2026)

### Session: Comprehensive Testing
**Date:** Jul 21, 2026

**Prompt:**
> Implement comprehensive testing: Vitest + RTL for frontend, Jest + Supertest for backend, Playwright for E2E. Cover auth, CRUD, validation, services, repositories. Configure CI, fixtures, and reports.

**Outcome:**
- Backend unit tests (services, repos, middleware, validators)
- Backend integration tests (Supertest against test database)
- Frontend component and hook tests (Vitest + RTL)
- Playwright E2E tests for 10 user flows
- GitHub Actions CI with 3 jobs
- `TESTING.md` guide

---

## Phase 6: Operations (Jul 22, 2026)

### Session: Database Connection Issues
**Date:** Jul 22, 2026

**Prompts:**
- Can't reach database server at `localhost:5432`
- Invalid email or password after setup

**Outcome:**
- Started PostgreSQL via Docker Compose
- Ran database seed for default credentials

---

### Session: Documentation
**Date:** Jul 22, 2026

**Prompt:**
> Create documentation: README, Architecture, Folder structure, API documentation, Database, Environment variables, Migration guide, Seed guide, Deployment, Troubleshooting, Contributing, AI prompt history, Reflection, PR description.

**Outcome:**
- Complete documentation suite in `docs/`
- Updated root README with links and credentials

---

## Dead-ends and failed attempts (raw)

These sessions did not succeed on the first try. Included for traceability — not summarized away.

### Jul 15 — Backend env not loading

**Prompt:** Run `npm run dev` after scaffold.

**Failure:** Backend crashed — `DATABASE_URL is required`.

**Root cause:** `import 'dotenv/config'` resolved `.env` relative to `apps/backend/`, not monorepo root.

**Fix:** Explicit path in `apps/backend/src/config/loadEnv.ts`:
```ts
config({ path: resolve(process.cwd(), '../../.env') });
```

---

### Jul 16 — CSS module not found

**Prompt:** `Cannot find module '@/styles/globals.css'`

**Failure:** TypeScript error; styles not applied in browser.

**Root cause:** Import path in layout pointed to `@/styles/globals.css` but file was at `src/app/globals.css`.

**Fix:** Corrected import in `apps/frontend/src/app/layout.tsx`.

---

### Jul 19 — Comment posting 422

**Prompt:** "Comment posting error"

**Failure:** API returned 422 Unprocessable Entity.

**Root cause:** Frontend sent wrong field name in an earlier iteration (`content` vs `message`).

**Fix:** Aligned `TaskComments.tsx` and `services/comments.ts` to `CreateCommentInput` from shared package. Regression tests added in `packages/shared/src/__tests__/contract.test.ts`.

---

### Jul 19 — Next.js chunk loading timeout

**Prompt:** "Loading chunk timeout on project detail page"

**Failure:** Dynamic import timeout in browser.

**Fix:** Cleared `.next` cache (`rm -rf apps/frontend/.next`) and restarted dev server. No code change required.

---

### Jul 22 — PostgreSQL not running

**Prompt:** `Can't reach database server at localhost:5432`

**Failure:** All Prisma queries failed at runtime.

**Root cause:** No Postgres installed; Docker not available on machine.

**Fix:** Installed via `brew install postgresql@16`, created user/database, ran migrations and seed. Documented in `docs/troubleshooting.md` and `scripts/setup-dev.sh`.

---

### Jul 22 — Invalid email or password after setup

**Prompt:** Login failed after DB setup.

**Failure:** Credentials rejected.

**Root cause:** Database migrated but not seeded.

**Fix:** `npm run db:seed` — credentials documented in README and `LEARNING-DASHBOARD/form-answers.md`.

---

## Development Patterns Observed

Across all sessions, the AI assistant consistently:

1. **Explored before implementing** — Used codebase exploration to understand existing patterns
2. **Followed layered architecture** — Controllers → Services → Repositories on backend
3. **Shared validators** — Added Zod schemas to `@project-tracker/shared` for both frontend and backend
4. **Matched existing conventions** — Naming, folder structure, error handling, API response format
5. **Added tests** — Unit and integration tests alongside feature implementation
6. **Iterated on bugs** — Fixed issues reported in follow-up prompts within the same session

## Prompt Tips for Future Sessions

Based on this history, effective prompts for this project include:

- Reference the tech stack explicitly (Next.js, Express, Prisma, etc.)
- Specify which layer to change (backend only, frontend only, or both)
- List concrete deliverables (endpoints, pages, components)
- Mention constraints (no new dependencies, follow existing patterns)
- Include acceptance criteria (responsive, validation, tests, optimistic updates)
