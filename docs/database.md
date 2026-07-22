# Database

## Overview

Project Tracker uses **PostgreSQL 16** with **Prisma ORM**. The schema is defined in `apps/backend/src/prisma/schema.prisma`.

## Entity Relationship Diagram

```
┌──────────┐       ┌─────────────────┐       ┌──────────┐
│   User   │──────<│  ProjectMember  │>──────│ Project  │
└──────────┘       └─────────────────┘       └──────────┘
     │                                              │
     │ created_by                                   │ has many
     │                                              ▼
     │                                        ┌──────────┐
     │                                        │   Task   │
     │                                        └──────────┘
     │ assigned_to                                  │
     │                                              │ has many
     ▼                                              ▼
┌──────────┐                                 ┌──────────┐
│   User   │─────────────────────────────────│ Comment  │
└──────────┘         authored by             └──────────┘

┌──────────────┐
│ RefreshToken │──── belongs to ──── User
└──────────────┘
```

## Enums

### UserRole

| Value | Description |
|-------|-------------|
| `ADMIN` | Full system access |
| `MEMBER` | Scoped to own projects |

### ProjectStatus

| Value | Description |
|-------|-------------|
| `PLANNING` | Project in planning phase |
| `ACTIVE` | Currently in progress |
| `ON_HOLD` | Paused |
| `COMPLETED` | Finished |

### TaskStatus

| Value | Description |
|-------|-------------|
| `TODO` | Not started |
| `IN_PROGRESS` | Being worked on |
| `REVIEW` | Awaiting review |
| `DONE` | Completed |

### TaskPriority

| Value | Description |
|-------|-------------|
| `LOW` | Low priority |
| `MEDIUM` | Default priority |
| `HIGH` | High priority |

## Models

### User (`users`)

| Column | Type | Constraints |
|--------|------|-------------|
| `id` | UUID | Primary key |
| `first_name` | TEXT | NOT NULL |
| `last_name` | TEXT | NOT NULL |
| `email` | TEXT | UNIQUE, NOT NULL |
| `password` | TEXT | NOT NULL (bcrypt hash) |
| `avatar` | TEXT | Nullable |
| `role` | UserRole | Default: `MEMBER` |
| `is_active` | BOOLEAN | Default: `true` |
| `created_at` | TIMESTAMP | Auto |
| `updated_at` | TIMESTAMP | Auto |

**Indexes:** `email`

**Relations:**
- Creates projects (`projectsCreated`)
- Has project memberships (`memberships`)
- Assigned tasks (`tasksAssigned`)
- Authored comments (`comments`)
- Has refresh tokens (`refreshTokens`)

### RefreshToken (`refresh_tokens`)

| Column | Type | Constraints |
|--------|------|-------------|
| `id` | UUID | Primary key |
| `token_hash` | TEXT | UNIQUE, NOT NULL |
| `user_id` | UUID | FK → users, CASCADE delete |
| `expires_at` | TIMESTAMP | NOT NULL |
| `revoked_at` | TIMESTAMP | Nullable |
| `created_at` | TIMESTAMP | Auto |

**Indexes:** `user_id`, `expires_at`

### Project (`projects`)

| Column | Type | Constraints |
|--------|------|-------------|
| `id` | UUID | Primary key |
| `name` | TEXT | NOT NULL |
| `description` | TEXT | Nullable |
| `color` | TEXT | Nullable (hex) |
| `status` | ProjectStatus | Default: `PLANNING` |
| `start_date` | TIMESTAMP | Nullable |
| `end_date` | TIMESTAMP | Nullable |
| `created_by_id` | UUID | FK → users, RESTRICT delete |
| `created_at` | TIMESTAMP | Auto |
| `updated_at` | TIMESTAMP | Auto |

**Indexes:** `status`, `created_by_id`

**Relations:**
- Created by user (`createdBy`)
- Has members (`members`)
- Has tasks (`tasks`)

### ProjectMember (`project_members`)

| Column | Type | Constraints |
|--------|------|-------------|
| `id` | UUID | Primary key |
| `project_id` | UUID | FK → projects, CASCADE delete |
| `user_id` | UUID | FK → users, CASCADE delete |
| `joined_at` | TIMESTAMP | Auto |

**Unique:** `(project_id, user_id)`

**Indexes:** `project_id`, `user_id`

### Task (`tasks`)

| Column | Type | Constraints |
|--------|------|-------------|
| `id` | UUID | Primary key |
| `title` | TEXT | NOT NULL |
| `description` | TEXT | Nullable |
| `priority` | TaskPriority | Default: `MEDIUM` |
| `status` | TaskStatus | Default: `TODO` |
| `due_date` | TIMESTAMP | Nullable |
| `assigned_to_id` | UUID | FK → users, SET NULL on delete |
| `project_id` | UUID | FK → projects, CASCADE delete |
| `created_at` | TIMESTAMP | Auto |
| `updated_at` | TIMESTAMP | Auto |

**Indexes:** `project_id`, `assigned_to_id`, `due_date`, `status`

**Relations:**
- Belongs to project (`project`)
- Assigned to user (`assignedTo`)
- Has comments (`comments`)

### Comment (`comments`)

| Column | Type | Constraints |
|--------|------|-------------|
| `id` | UUID | Primary key |
| `message` | TEXT | NOT NULL |
| `user_id` | UUID | FK → users, CASCADE delete |
| `task_id` | UUID | FK → tasks, CASCADE delete |
| `created_at` | TIMESTAMP | Auto |
| `updated_at` | TIMESTAMP | Auto |

**Indexes:** `task_id`, `user_id`

## Cascade Behavior

| Parent deleted | Child behavior |
|---------------|----------------|
| User | Refresh tokens deleted; project memberships deleted; comments deleted; task assignments set to NULL |
| Project | Members, tasks, and comments deleted |
| Task | Comments deleted |
| User (creator) | Project deletion blocked (RESTRICT) |

## Migrations

| Migration | Date | Description |
|-----------|------|-------------|
| `20260716055155_init` | 2026-07-16 | Initial schema: users, projects, project_members, tasks, comments |
| `20260716084423_add_refresh_tokens` | 2026-07-16 | Added refresh_tokens table for auth |

See [Migrations Guide](migrations.md) for how to create and apply migrations.

## Prisma Commands

```bash
# Generate client after schema changes
npm run db:generate

# Create a new migration (development)
npm run db:migrate

# Apply migrations (production/CI)
npm run db:migrate:deploy

# Push schema without migration files (prototyping only)
npm run db:push

# Open visual database browser
npm run db:studio

# Seed sample data
npm run db:seed
```

## Connection

The database connection is configured via `DATABASE_URL` in `.env`:

```
postgresql://<user>:<password>@<host>:<port>/<database>
```

Default local development:

```
postgresql://project_tracker:project_tracker_password@localhost:5432/project_tracker
```
