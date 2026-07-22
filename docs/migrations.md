# Migration Guide

## Overview

Database migrations are managed by Prisma and stored in `apps/backend/src/prisma/migrations/`. Each migration is a versioned SQL file that modifies the database schema.

## Existing Migrations

| Migration | File | Description |
|-----------|------|-------------|
| `20260716055155_init` | `migrations/20260716055155_init/migration.sql` | Initial schema with users, projects, project_members, tasks, comments |
| `20260716084423_add_refresh_tokens` | `migrations/20260716084423_add_refresh_tokens/migration.sql` | Added refresh_tokens table for JWT refresh flow |

## Development Workflow

### First-time setup

After cloning the repository and configuring `.env`:

```bash
# Generate Prisma client
npm run db:generate

# Apply all migrations
npm run db:migrate

# (Optional) Seed sample data
npm run db:seed
```

### Creating a new migration

1. Edit the Prisma schema at `apps/backend/src/prisma/schema.prisma`
2. Create and apply the migration:

```bash
npm run db:migrate
```

Prisma will prompt for a migration name (e.g. `add_task_labels`). This:
- Generates a new SQL file in `migrations/<timestamp>_<name>/`
- Applies the migration to your local database
- Regenerates the Prisma client

3. Commit both the schema change and the migration SQL file

### Prototyping without migrations

For rapid prototyping only (not recommended for shared/production databases):

```bash
npm run db:push
```

This syncs the schema directly without creating migration files. Use `db:migrate` before committing schema changes.

## Production / CI Deployment

Apply pending migrations without prompts:

```bash
npm run db:migrate:deploy
```

This is used in:
- GitHub Actions CI (integration and E2E test jobs)
- Production deployment (run before starting the backend)

### Production deployment sequence

```bash
# 1. Apply migrations
npm run db:migrate:deploy

# 2. (Optional) Seed if first deploy
npm run db:seed

# 3. Start the backend
npm run start -w @project-tracker/backend
```

## Docker Compose

When using Docker Compose, run migrations before or after starting services:

```bash
# Start PostgreSQL only
docker compose up postgres -d

# Apply migrations from host
npm run db:migrate:deploy

# Start full stack
docker compose up --build
```

Alternatively, add a migration step to your deployment pipeline that runs `db:migrate:deploy` against the production database before deploying the new backend version.

## Test Database

Integration tests use a separate database. Set up once:

```bash
# Create test database
docker exec -it project-tracker-postgres psql -U project_tracker \
  -c "CREATE DATABASE project_tracker_test;"

# Apply migrations to test database
TEST_DATABASE_URL=postgresql://project_tracker:project_tracker_password@localhost:5432/project_tracker_test \
  npm run db:migrate:deploy -w @project-tracker/backend
```

## Resetting the Database

To completely reset your local database:

```bash
# Drop and recreate (destructive!)
npx prisma migrate reset -w @project-tracker/backend
```

This will:
1. Drop the database
2. Recreate it
3. Apply all migrations
4. Run the seed script

## Troubleshooting Migrations

### Migration drift

If your database schema doesn't match migration history:

```bash
# Check migration status
npx prisma migrate status -w @project-tracker/backend
```

### Failed migration

1. Fix the issue in the migration SQL or schema
2. Mark the migration as resolved:

```bash
npx prisma migrate resolve --applied <migration_name> -w @project-tracker/backend
```

### Schema out of sync

```bash
# Regenerate client after manual fixes
npm run db:generate
```

See [Troubleshooting](troubleshooting.md) for more common database issues.

## Best Practices

1. **Always create migrations** — Never modify production databases manually
2. **Review generated SQL** — Check migration files before committing
3. **Test migrations** — Run `db:migrate:deploy` against a copy of production data before deploying
4. **Backward compatibility** — Prefer additive changes (new columns with defaults) over destructive ones
5. **One change per migration** — Keep migrations focused and reviewable
