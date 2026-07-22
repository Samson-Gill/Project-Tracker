# Project Tracker

A production-ready full-stack monorepo for tracking projects, tasks, and team collaboration.

## Features

- **Dashboard** — Statistics, charts (project completion, task status, priority, monthly trends), recent activity, and upcoming deadlines
- **Projects** — CRUD, member management, status tracking, and progress metrics
- **Tasks** — Kanban-style workflow (TODO → IN_PROGRESS → REVIEW → DONE), priorities, assignments, and due dates
- **Comments** — Threaded discussion on tasks
- **Users & Profile** — Profile editing, password change, avatar URL, admin user management
- **Authentication** — JWT access tokens with httpOnly refresh token rotation

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | Next.js 15, React 19, TypeScript, Tailwind CSS, shadcn/ui, TanStack Query, Zustand |
| Backend | Express.js, TypeScript, Prisma ORM, PostgreSQL 16 |
| Shared | Zod validators, shared TypeScript types |
| Testing | Jest, Supertest, Vitest, React Testing Library, Playwright |
| Infrastructure | Docker Compose, GitHub Actions CI |

## Prerequisites

- **Node.js** >= 20
- **npm** >= 10
- **Docker** & **Docker Compose** (optional, for containerized development)

## Quick Start

### 1. Clone and install

```bash
git clone <repository-url>
cd project-tracker
npm run setup
```

`npm run setup` installs dependencies, copies `.env`, starts PostgreSQL (Docker if available), runs migrations, and seeds the database.

**Manual setup** (if you prefer step-by-step):

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env` if needed. See [Environment Variables](docs/environment-variables.md) for details.

### 3. Start PostgreSQL

**Option A — Docker (recommended)**

```bash
docker compose up postgres -d
```

**Option B — Local PostgreSQL**

Create a database matching `DATABASE_URL` in your `.env` file.

### 4. Initialize the database

```bash
npm run db:generate
npm run db:migrate
npm run db:seed
```

### 5. Run development servers

```bash
npm run dev
```

| Service  | URL |
|----------|-----|
| Frontend | http://localhost:3000 |
| Backend  | http://localhost:4000 |
| Health   | http://localhost:4000/health |

### Default login credentials (after seeding)

| Email | Password | Role |
|-------|----------|------|
| `admin@projecttracker.com` | `Password123!` | ADMIN |
| `sam@projecttracker.com` | `Password123!` | MEMBER |
| `jordan@projecttracker.com` | `Password123!` | MEMBER |
| `taylor@projecttracker.com` | `Password123!` | MEMBER |

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm run setup` | One-command install, DB migrate, and seed |
| `npm run dev` | Start frontend and backend concurrently |
| `npm run build` | Build all packages and apps |
| `npm run lint` | Lint all workspaces |
| `npm run test` | Run unit + integration tests |
| `npm run test:unit` | Backend unit + frontend tests |
| `npm run test:integration` | Backend integration tests |
| `npm run test:e2e` | Playwright end-to-end tests |
| `npm run format` | Format code with Prettier |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:migrate` | Run Prisma migrations (dev) |
| `npm run db:migrate:deploy` | Apply migrations (production/CI) |
| `npm run db:push` | Push schema without migration files |
| `npm run db:seed` | Seed database with sample data |
| `npm run db:studio` | Open Prisma Studio |

## Docker

Run the full stack with Docker Compose:

```bash
docker compose up --build
```

Services:

- **postgres** — PostgreSQL 16 on port `5432`
- **backend** — Express API on port `4000`
- **frontend** — Next.js app on port `3000`

See [Deployment](docs/deployment.md) for production guidance.

## Documentation

| Document | Description |
|----------|-------------|
| [Architecture](docs/architecture.md) | System design, layers, and data flow |
| [Folder Structure](docs/folder-structure.md) | Monorepo layout and conventions |
| [API Reference](docs/api.md) | REST API endpoints and schemas |
| [Database](docs/database.md) | Schema, models, and relationships |
| [Environment Variables](docs/environment-variables.md) | Configuration reference |
| [Migrations](docs/migrations.md) | Database migration guide |
| [Seed Guide](docs/seed.md) | Seeding and sample data |
| [Deployment](docs/deployment.md) | Docker and production deployment |
| [Troubleshooting](docs/troubleshooting.md) | Common issues and fixes |
| [Contributing](docs/contributing.md) | Development workflow and standards |
| [Planning & acceptance criteria](docs/planning-and-acceptance-criteria.md) | Phased plan and done-when checks |
| [AI review log](docs/ai-review-log.md) | Documented AI output review sessions |
| [Demo walkthrough](docs/demo-walkthrough.md) | 5-minute demo script |
| [Testing](../TESTING.md) | Test suites and CI |
| [AI Prompt History](docs/ai-prompt-history.md) | Development session log (includes dead-ends) |
| [Reflection](docs/reflection.md) | Project retrospective |
| [Project overview](README.md) | Quick start, credentials, and project structure |

## Project Structure

```
project-tracker/
├── apps/
│   ├── frontend/     # Next.js 15 (App Router) + TypeScript + Tailwind
│   └── backend/      # Express.js + TypeScript + Prisma
├── packages/
│   └── shared/       # Shared types, constants, and validation schemas
├── docs/             # Project documentation
├── e2e/              # Playwright end-to-end tests
├── .github/workflows # CI pipeline
├── docker-compose.yml
└── package.json      # Root workspace configuration
```

See [Folder Structure](docs/folder-structure.md) for the full breakdown.

## License

Private — All rights reserved.
