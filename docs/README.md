# Project Tracker Documentation

Welcome to the Project Tracker documentation. This directory contains technical reference and operational guides for the monorepo.

## Contents

| Document | Description |
|----------|-------------|
| [Architecture](architecture.md) | System design, authentication flow, and architectural decisions |
| [Folder Structure](folder-structure.md) | Monorepo layout, naming conventions, and module organization |
| [API Reference](api.md) | REST API endpoints, request/response formats, and authentication |
| [Database](database.md) | Prisma schema, models, enums, indexes, and relationships |
| [Environment Variables](environment-variables.md) | Configuration reference for development, test, and production |
| [Migrations](migrations.md) | Creating and applying database migrations |
| [Seed Guide](seed.md) | Seeding the database with sample data |
| [Deployment](deployment.md) | Docker Compose, production builds, and CI/CD |
| [Troubleshooting](troubleshooting.md) | Common errors and how to resolve them |
| [Contributing](contributing.md) | Development workflow, code standards, and pull request process |
| [Planning & acceptance criteria](planning-and-acceptance-criteria.md) | Phased plan with done-when checks |
| [AI review log](ai-review-log.md) | Documented AI output review sessions |
| [Demo walkthrough](demo-walkthrough.md) | 5-minute demo script |
| [AI Prompt History](ai-prompt-history.md) | Development sessions including dead-ends |
| [Reflection](reflection.md) | Project retrospective and lessons learned |

## Related Documentation

- [Root README](../README.md) — Quick start and overview
- [Testing Guide](../TESTING.md) — Unit, integration, and E2E testing
- [Exercise submission](../LEARNING-DASHBOARD/README.md) — AI capability exercise artifacts
- [PR Description](PR_DESCRIPTION.md) — Pull request template for documentation work

## API Base URL

```
http://localhost:4000/api/v1
```

Health check (unversioned):

```
http://localhost:4000/health
```
