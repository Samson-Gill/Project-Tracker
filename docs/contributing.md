# Contributing

Thank you for contributing to Project Tracker. This guide covers the development workflow, code standards, and pull request process.

## Getting Started

1. Clone the repository
2. Install dependencies: `npm install`
3. Copy environment: `cp .env.example .env`
4. Start PostgreSQL: `docker compose up postgres -d`
5. Run migrations and seed: `npm run db:migrate && npm run db:seed`
6. Start development: `npm run dev`

See the [README](../README.md) for full setup instructions.

## Development Workflow

### Branch naming

Use descriptive branch names:

```
feature/add-task-labels
fix/comment-validation-error
docs/update-api-reference
refactor/dashboard-queries
```

Cloud Agents should use: `cursor/<ticket>-<summary>`

### Making changes

1. Create a feature branch from `main`
2. Make focused, incremental changes
3. Follow existing code patterns and conventions
4. Add or update tests for behavior changes
5. Run linting and tests before submitting
6. Open a pull request against `main`

### Before submitting

```bash
# Lint
npm run lint

# Format check
npm run format:check

# Unit tests
npm run test:unit

# Integration tests (requires PostgreSQL)
npm run test:integration

# E2E tests (requires PostgreSQL + seed)
npm run db:seed && npm run test:e2e
```

## Code Standards

### General

- **TypeScript** everywhere — no `any` unless absolutely necessary
- **Minimal scope** — smallest change that solves the problem
- **No unrelated changes** — don't mix refactors with feature work
- **Match existing patterns** — read surrounding code before writing

### Backend

- **Layered architecture** — Controllers → Services → Repositories
- **Validation** — Use shared Zod schemas from `@project-tracker/shared`
- **Error handling** — Throw custom error classes from `apps/backend/src/errors/`
- **No business logic in controllers** — delegate to services
- **No Prisma calls in services** — delegate to repositories

### Frontend

- **Feature modules** — Co-locate components, hooks, and services under `features/`
- **Server state** — TanStack React Query for API data
- **Client state** — Zustand for auth and UI state
- **Forms** — React Hook Form + Zod validation
- **Components** — Use shadcn/ui primitives from `components/ui/`

### Shared package

- Add types and validators that are used by both frontend and backend
- Build after changes: `npm run build -w @project-tracker/shared`

### Naming

| Item | Convention | Example |
|------|-----------|---------|
| Files | camelCase | `taskService.ts` |
| React components | PascalCase | `TaskCard.tsx` |
| Database tables | snake_case | `project_members` |
| API paths | kebab-case | `/api/v1/auth/refresh` |
| Environment vars | SCREAMING_SNAKE_CASE | `DATABASE_URL` |

## Testing Requirements

| Change type | Required tests |
|-------------|---------------|
| New API endpoint | Integration test (Supertest) |
| Service logic | Unit test (Jest) |
| React component | Component test (Vitest + RTL) |
| User flow | E2E test (Playwright) |
| Bug fix | Regression test |

See [TESTING.md](../TESTING.md) for detailed testing instructions.

## Database Changes

1. Edit `apps/backend/src/prisma/schema.prisma`
2. Create migration: `npm run db:migrate`
3. Commit both schema and migration SQL
4. Update seed data if needed
5. Document changes in [Database](database.md)

See [Migration Guide](migrations.md).

## Pull Request Process

### PR title

Use conventional prefixes:

```
feat: add task label filtering
fix: resolve comment validation on empty message
docs: add API reference for dashboard endpoint
test: add E2E test for project deletion
refactor: extract dashboard query optimization
```

### PR description

Include:

- **Summary** — What changed and why (1–3 bullet points)
- **Test plan** — Steps to verify the changes
- **Screenshots** — For UI changes

See [PR Description template](PR_DESCRIPTION.md).

### Review criteria

- Code follows project conventions
- Tests pass in CI
- No security vulnerabilities introduced
- Documentation updated if behavior changed
- No secrets or credentials in code

## Dependencies

- Do not add new dependencies unless necessary
- Prefer well-maintained libraries
- Pin versions and update lockfiles
- Justify new dependencies in the PR description

## Security

- Never commit `.env` files or secrets
- Use environment variables for all configuration
- Follow secure coding defaults (no `eval`, no disabled TLS, no auth bypasses)
- Report security issues privately to the project maintainers

## Documentation

When your changes affect:

| Area | Update |
|------|--------|
| API endpoints | `docs/api.md` |
| Database schema | `docs/database.md` |
| Environment variables | `docs/environment-variables.md` |
| Deployment process | `docs/deployment.md` |
| New features | Root `README.md` features list |

## Questions?

- Check [Troubleshooting](troubleshooting.md) for common issues
- Review [Architecture](architecture.md) for system design context
- Read existing code in the relevant feature module for patterns
