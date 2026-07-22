# LEARNING-DASHBOARD — AI Capability Exercise Submission

**Developer:** Sam Songill  
**Role:** Full-Stack Developer  
**Tech Stack:** Next.js 15, React 19, Express, Prisma, PostgreSQL, TypeScript  
**AI Tool:** Cursor (Agent mode)  
**Project Option:** Project Tracker — full-stack project/task management application  
**Submitted:** 22 July 2026  

## Artifact index

| Artifact | Location |
|----------|----------|
| Source code | Repository root |
| Prompt history (summary + dead-ends) | `docs/ai-prompt-history.md` |
| AI review log | `docs/ai-review-log.md` |
| Planning & acceptance criteria | `docs/planning-and-acceptance-criteria.md` |
| Reflection | `docs/reflection.md` |
| Demo walkthrough | `docs/demo-walkthrough.md` |
| PR description | `docs/PR_DESCRIPTION.md` |
| Test guide | `TESTING.md` |
| Form answers | `LEARNING-DASHBOARD/form-answers.md` |
| Git history | `.git/` (initialized Jul 22, 2026) |

## Quick verification

```bash
npm run setup          # install + migrate + seed
npm test               # unit + integration (requires Postgres)
npm run test:e2e       # Playwright (requires Postgres + seed)
```

Default login: `admin@projecttracker.com` / `Password123!` (see `apps/backend/src/prisma/seed.ts:33`)
