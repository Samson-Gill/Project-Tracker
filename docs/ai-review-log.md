# AI Review Log

Record of deliberate review-and-challenge sessions after AI-generated code. Each entry documents what was reviewed, what was questioned, and what changed.

---

## Review 1 — Monorepo scaffold (Jul 15)

**AI output reviewed:** Initial `package.json`, Docker Compose, backend `index.ts`, frontend layout.

**Challenges raised:**
- Backend failed to load root `.env` when run from workspace — AI assumed `dotenv/config` would find monorepo root.
- `.gitignore` initially excluded Prisma migrations — caught before commit; migrations must be version-controlled.

**Changes applied:**
- Added explicit `dotenv` path resolution in `apps/backend/src/index.ts`
- Removed `prisma/migrations/` from `.gitignore`

**Security check:** Verified JWT_SECRET required at startup via Zod env validation; no hardcoded secrets in source.

---

## Review 2 — Authentication module (Jul 16)

**AI output reviewed:** `authService.ts`, refresh token rotation, middleware chain.

**Challenges raised:**
- "Is refresh token stored in plaintext?" — Verified SHA-hashed in `RefreshToken` table.
- "Can MEMBER access admin user endpoints?" — Traced `authorize` middleware on user routes.

**Changes applied:** None required; implementation met requirements after trace-through.

**Tests added:** `authService.test.ts`, `authenticate.test.ts`, `authorize.test.ts`, `auth.integration.test.ts`.

---

## Review 3 — Comment posting bug (Jul 19)

**AI output reviewed:** `TaskComments.tsx` form submit vs `createCommentSchema` vs API route.

**Issue found:** Frontend sent `{ content: "..." }` in an earlier iteration; backend expected `{ message: "..." }`. User-reported 422 error.

**Changes applied:**
- Aligned frontend service to `CreateCommentInput` type from shared package
- Added contract tests in `packages/shared/src/__tests__/contract.test.ts` to prevent regression

**Lesson:** Cross-layer contract tests should run on every PR.

---

## Review 4 — Theme migration (Jul 18)

**AI output reviewed:** Bulk CSS/token changes across 30+ files.

**Challenges raised:**
- `text-body` class referenced before defined in Tailwind config — build warning.
- Dark mode tokens inconsistent with brand palette.

**Changes applied:**
- Added typography scale to `tailwind.config.ts` before component updates
- User provided screenshot reference for color verification

---

## Review 5 — Comprehensive testing (Jul 21)

**AI output reviewed:** Jest config migration, integration test helpers, Playwright fixtures.

**Challenges raised:**
- "Do integration tests skip gracefully without DB?" — Verified `isDatabaseAvailable()` guard.
- "Are E2E tests independent?" — Each test registers unique users via `uniqueEmail()`.

**Changes applied:**
- Added `TESTING.md` with explicit DB setup steps
- CI workflow runs migrations before integration and E2E jobs

---

## Review 6 — Documentation suite (Jul 22)

**AI output reviewed:** 14 markdown files generated from codebase analysis.

**Challenges raised:**
- API doc endpoint count vs actual routes — manually counted 29 handlers, documented as 30+.
- Seed credentials in README — confirmed match `seed.ts` lines 16 and 33.

**Changes applied:**
- Added cross-reference checklist in `docs/PR_DESCRIPTION.md` test plan.

---

## Review checklist (reusable)

After each AI session, ask:

1. What did the AI assume about environment, paths, or existing code?
2. Are shared types/validators used on both frontend and backend?
3. What security risks exist (auth bypass, missing validation, secrets)?
4. What is untested? Add at least one test for the riskiest path.
5. Can a new developer run this from README alone?
