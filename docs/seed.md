# Seed Guide

## Overview

The seed script populates the database with realistic sample data for development and testing. It is located at `apps/backend/src/prisma/seed.ts`.

## Running the Seed

```bash
# From the monorepo root
npm run db:seed

# Or directly in the backend workspace
npm run db:seed -w @project-tracker/backend
```

### Prerequisites

1. PostgreSQL is running
2. Migrations have been applied (`npm run db:migrate` or `npm run db:migrate:deploy`)
3. `.env` is configured with a valid `DATABASE_URL`

## What Gets Seeded

The seed script **clears all existing data** before inserting sample records.

| Entity | Count | Details |
|--------|-------|---------|
| Users | 4 | 1 admin, 3 members |
| Projects | 5 | Various statuses (ACTIVE, PLANNING, ON_HOLD, COMPLETED) |
| Project Members | 12 | Cross-project team assignments |
| Tasks | 20 | Mixed statuses, priorities, and due dates |
| Comments | 15 | Distributed across tasks |

### Users

All users share the same default password: **`Password123!`**

| Name | Email | Role |
|------|-------|------|
| Alex Admin | `admin@projecttracker.com` | ADMIN |
| Sam Song | `sam@projecttracker.com` | MEMBER |
| Jordan Lee | `jordan@projecttracker.com` | MEMBER |
| Taylor Morgan | `taylor@projecttracker.com` | MEMBER |

### Projects

| Project | Status | Creator | Members |
|---------|--------|---------|---------|
| Website Redesign | ACTIVE | Admin | Admin, Sam, Jordan |
| Mobile App MVP | PLANNING | Admin | Admin, Taylor |
| API Platform | ACTIVE | Sam | Sam, Jordan, Taylor |
| Internal Tools | ON_HOLD | Jordan | Jordan, Taylor |
| Customer Portal | COMPLETED | Admin | Admin, Sam |

### Tasks

20 tasks are distributed across all projects with varied:
- Statuses: TODO, IN_PROGRESS, REVIEW, DONE
- Priorities: LOW, MEDIUM, HIGH
- Due dates: past, present, and future
- Assignments: all team members

### Comments

15 comments are attached to various tasks, simulating team discussion.

## Expected Output

```
Seeding database...
Seed completed successfully:
  Users:           4 (1 admin, 3 members)
  Projects:        5
  Project Members: 12
  Tasks:           20
  Comments:        15

Default password for all users: Password123!
```

## Using Seed Data

### Login to the application

1. Start the dev servers: `npm run dev`
2. Navigate to http://localhost:3000/login
3. Log in with any seeded email and `Password123!`

### Admin vs member experience

- **Admin** (`admin@projecttracker.com`) — sees all projects, can manage users
- **Member** (`sam@projecttracker.com`) — sees only projects they belong to

### E2E tests

CI automatically seeds the database before running Playwright tests:

```yaml
# .github/workflows/ci.yml
- name: Seed database
  run: npm run db:seed -w @project-tracker/backend
```

## Re-seeding

To reset and re-seed at any time:

```bash
npm run db:seed
```

This is safe to run repeatedly — it clears all data first.

For a full database reset (drop + migrate + seed):

```bash
npx prisma migrate reset -w @project-tracker/backend
```

## Customizing Seed Data

Edit `apps/backend/src/prisma/seed.ts` to modify:

- User accounts and roles
- Project names, statuses, and dates
- Task assignments and priorities
- Comment content

After editing, run `npm run db:seed` to apply changes.

### Adding new seed entities

Follow the existing pattern in `seed.ts`:

1. Delete existing records (respect foreign key order)
2. Create parent entities first (users → projects → members → tasks → comments)
3. Log a summary at the end

## Prisma Configuration

The seed command is registered in `apps/backend/package.json`:

```json
"prisma": {
  "seed": "tsx src/prisma/seed.ts"
}
```

Prisma automatically runs the seed after `prisma migrate reset`. For manual seeding, use `npm run db:seed`.

## Security Note

The default password (`Password123!`) is for **local development and testing only**. Never use seed credentials in production. Change all passwords or skip seeding in production deployments.
