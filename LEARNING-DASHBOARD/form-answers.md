# Form Answers — AI Capability Exercise

Cross-references verified against repository on 22 Jul 2026.

---

## Section A: Project overview

**Q: What did you build?**  
A production-ready full-stack Project Tracker: monorepo with Next.js frontend, Express API, PostgreSQL via Prisma, JWT auth, project/task CRUD, dashboard analytics, and four test layers.

**Q: How long did development take?**  
~1 week across ~20 Cursor sessions (Jul 15–22, 2026). See `docs/ai-prompt-history.md` for phase breakdown.

**Q: What AI tool did you use?**  
Cursor Agent mode with codebase exploration subagents.

---

## Section B: Requirement analysis

**Q: How did you scope the work?**  
Architecture-first: Session 1 scaffolded the monorepo with zero business logic. Each subsequent session added one domain (DB, auth, projects, tasks, testing). Plan documented in `docs/planning-and-acceptance-criteria.md`.

**Q: What assumptions did you document?**  
Login-only UI (register API exists, no UI), PostgreSQL required, single-tenant, manual API docs. See planning doc § Assumptions.

**Q: What edge case bit you in production?**  
Comment posting failed because frontend payload field didn't match backend schema. Fixed and regression-tested. See `docs/ai-review-log.md` Review 3 and `packages/shared/src/validators/contract.test.ts`.

---

## Section C: AI workflow

**Q: How did you maintain context across sessions?**  
Phased prompts referenced tech stack and layer boundaries ("backend only", "no APIs yet"). Shared validators in `@project-tracker/shared` prevent FE/BE drift.

**Q: Give an example of iterative prompting.**  
1. "CSS not visible" → fixed import path in `apps/frontend/src/app/layout.tsx`  
2. "Can't reach database" → diagnosed Postgres not running (`docs/troubleshooting.md`)  
3. Screenshot of truncated filters → fixed `apps/frontend/src/features/tasks/components/TaskFilters.tsx`

**Q: Did you review AI output before accepting?**  
Yes. Six documented review sessions in `docs/ai-review-log.md` covering scaffold env loading, auth security, comment bug, theme migration, testing setup, and documentation accuracy.

**Q: Example of correcting an AI mistake.**  
Backend `index.ts` didn't load monorepo root `.env`. AI initially used `import 'dotenv/config'` which resolved relative to `apps/backend/`. Fixed with explicit path — see `apps/backend/src/config/loadEnv.ts`.

---

## Section D: Code references (verified)

| Claim | Reference | Verified |
|-------|-----------|----------|
| 6 database models | `apps/backend/src/prisma/schema.prisma` | ✓ User, RefreshToken, Project, ProjectMember, Task, Comment |
| 2 migrations | `apps/backend/src/prisma/migrations/` | ✓ `20260716055155_init`, `20260716084423_add_refresh_tokens` |
| JWT auth middleware | `apps/backend/src/middlewares/authenticate.ts:5-33` | ✓ |
| Shared comment schema | `packages/shared/src/validators/index.ts:257-259` | ✓ |
| 153 backend unit tests | Run `npm run test:unit -w @project-tracker/backend` | ✓ 29 suites, 153 tests |
| 36 frontend unit tests | Run `npm run test -w @project-tracker/frontend` | ✓ 9 files, 36 tests |
| 10 E2E flows | `e2e/auth.spec.ts`, `e2e/projects.spec.ts`, `e2e/tasks.spec.ts` | ✓ |
| CI pipeline (3 jobs) | `.github/workflows/ci.yml` | ✓ unit, integration, e2e |
| Seed admin credentials | `apps/backend/src/prisma/seed.ts:16,33` | ✓ `admin@projecttracker.com` / `Password123!` |

---

## Section E: Testing & debugging

**Q: What test tiers exist?**  
1. Backend unit (Jest) — services, repos, middleware, validators  
2. Backend integration (Jest + Supertest) — full HTTP against test DB  
3. Frontend unit (Vitest + RTL) — components, hooks, shared schemas  
4. E2E (Playwright) — 10 user flows  

**Q: Describe a debugging scenario.**  
Jul 22: Prisma error "Can't reach database server at localhost:5432". Diagnosed with `lsof -i :5432` — nothing listening. Installed PostgreSQL via Homebrew (`brew install postgresql@16`), created user/database, ran `npm run db:migrate` and `npm run db:seed`. Session transcript: Cursor agent `196a03a7`.

**Q: What test gap did you close after the comment bug?**  
Added `contract.test.ts` in shared package (`packages/shared/src/__tests__/`) and `crossLayerContracts.integration.test.ts` to verify frontend-valid payloads are accepted by API and invalid payloads return 422.

---

## Section F: Documentation & ownership

**Q: Can someone run the project from README?**  
Yes. `npm run setup` (new) or manual steps in README § Quick Start. Requires Node 20+, PostgreSQL (Docker or local).

**Q: What are known limitations?**  
Documented in `docs/reflection.md` § What Would We Do Differently: no registration UI, no OpenAPI auto-gen, no production deploy workflow, activity computed at query time.

**Q: What would you do differently?**  
See `docs/reflection.md` — seed in scaffold, design system first, OpenAPI from day one, dedicated Activity table.

---

## Section G: Reflection

**Q: Biggest strength of AI-assisted development?**  
Speed with consistency — after the scaffold, AI reliably followed layered architecture and shared validator patterns.

**Q: Biggest limitation?**  
Runtime/environment debugging requires user-provided error messages. AI cannot see "database not running" without logs.

**Q: One workflow improvement for next project?**  
Run cross-layer contract tests after every session that touches both frontend forms and backend routes.
