# Folder Structure

## Monorepo Root

```
project-tracker/
├── apps/
│   ├── frontend/              # Next.js 15 application
│   └── backend/               # Express API server
├── packages/
│   └── shared/                # Shared types, validators, constants
├── docs/                      # Project documentation
├── e2e/                       # Playwright end-to-end tests
│   ├── fixtures/              # Test fixtures (auth, data)
│   ├── pages/                 # Page object models
│   └── tests/                 # E2E test specs
├── .github/
│   └── workflows/
│       └── ci.yml             # GitHub Actions CI pipeline
├── docker-compose.yml         # Local/production Docker stack
├── playwright.config.ts       # Playwright configuration
├── package.json               # Root workspace scripts
├── .env.example               # Environment variable template
├── .env.test.example          # Test environment template
├── README.md                  # Project overview
└── TESTING.md                 # Testing guide
```

## Frontend (`apps/frontend`)

```
apps/frontend/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── (auth)/                   # Auth route group
│   │   │   ├── layout.tsx
│   │   │   └── login/page.tsx
│   │   ├── (dashboard)/              # Protected route group
│   │   │   ├── layout.tsx            # Sidebar + AuthGuard
│   │   │   ├── page.tsx              # Dashboard
│   │   │   ├── projects/
│   │   │   │   ├── page.tsx          # Project list
│   │   │   │   └── [id]/page.tsx     # Project detail + tasks
│   │   │   ├── profile/page.tsx
│   │   │   └── settings/page.tsx
│   │   ├── layout.tsx                # Root layout
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/                       # shadcn/ui primitives
│   │   └── layout/                   # Header, Sidebar, Breadcrumbs
│   ├── features/                     # Feature modules
│   │   ├── auth/                     # Login, guards, hooks
│   │   ├── dashboard/                # Charts, stats, activity
│   │   ├── projects/                 # Project CRUD, members
│   │   ├── tasks/                    # Task board, comments
│   │   ├── profile/                  # Profile modal, forms
│   │   └── settings/                 # Settings page
│   ├── hooks/                        # Shared custom hooks
│   ├── services/
│   │   └── api.ts                    # Axios client + interceptors
│   ├── store/
│   │   └── authStore.ts              # Zustand auth state
│   ├── types/                        # Frontend-specific types
│   ├── utils/                        # Utility functions
│   ├── lib/                          # cn() and library helpers
│   ├── constants/                    # App constants
│   └── styles/                       # Additional styles
├── public/                           # Static assets
├── Dockerfile
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── vitest.config.ts
└── package.json
```

### Feature module convention

Each feature under `src/features/` typically contains:

```
features/<name>/
├── components/       # Feature-specific UI components
├── hooks/            # React Query hooks and mutations
├── services/         # API call functions (optional)
├── types/            # Feature-specific types (optional)
└── utils/            # Feature-specific utilities (optional)
```

## Backend (`apps/backend`)

```
apps/backend/
├── src/
│   ├── index.ts                      # Server entry point
│   ├── app.ts                        # Express app setup
│   ├── controllers/                  # HTTP request handlers
│   │   ├── authController.ts
│   │   ├── userController.ts
│   │   ├── projectController.ts
│   │   ├── taskController.ts
│   │   ├── commentController.ts
│   │   └── dashboardController.ts
│   ├── routes/                       # Route definitions
│   │   ├── apiRouter.ts              # Mounts all v1 routes
│   │   ├── authRoutes.ts
│   │   ├── userRoutes.ts
│   │   ├── projectRoutes.ts
│   │   ├── taskRoutes.ts
│   │   ├── commentRoutes.ts
│   │   ├── dashboardRoutes.ts
│   │   └── healthRoutes.ts
│   ├── services/                     # Business logic
│   ├── repositories/                 # Prisma data access
│   ├── middlewares/
│   │   ├── authenticate.ts           # JWT verification
│   │   ├── authorize.ts              # Role-based access
│   │   ├── validate.ts               # Zod validation
│   │   └── errorHandler.ts           # Global error handler
│   ├── validators/                   # Backend-specific validation tests
│   ├── utils/
│   │   ├── jwt.ts
│   │   ├── cookies.ts
│   │   ├── mappers.ts
│   │   └── logger.ts
│   ├── errors/                       # Custom error classes
│   ├── config/
│   │   ├── env.ts                    # Zod-validated env vars
│   │   ├── database.ts
│   │   └── loadEnv.ts
│   ├── constants/
│   ├── types/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── seed.ts
│   │   └── migrations/
│   └── test/
│       ├── integration/              # Supertest integration tests
│       ├── helpers/                  # Test utilities
│       └── mocks/                    # Prisma mocks
├── Dockerfile
├── jest.config.ts
├── tsconfig.json
└── package.json
```

## Shared Package (`packages/shared`)

```
packages/shared/
├── src/
│   ├── index.ts              # Public exports
│   ├── types/
│   │   ├── index.ts          # SafeUser, SafeProject, DashboardResponse, etc.
│   │   └── enums.ts
│   ├── validators/
│   │   └── index.ts          # Zod schemas for all API inputs
│   └── constants/
│       └── index.ts          # API_VERSION, pagination, HTTP status
├── tsconfig.json
└── package.json
```

## E2E Tests (`e2e/`)

```
e2e/
├── fixtures/
│   └── auth.ts               # Login helper for tests
├── pages/
│   ├── login.page.ts
│   ├── dashboard.page.ts
│   ├── projects.page.ts
│   └── project-detail.page.ts
└── tests/
    ├── auth.spec.ts
    ├── projects.spec.ts
    ├── tasks.spec.ts
    └── comments.spec.ts
```

## Naming Conventions

| Item | Convention | Example |
|------|-----------|---------|
| Files | camelCase | `authController.ts` |
| React components | PascalCase | `ProjectCard.tsx` |
| Routes | kebab-case paths | `/projects/[id]` |
| Database tables | snake_case | `project_members` |
| Prisma models | PascalCase | `ProjectMember` |
| Environment vars | SCREAMING_SNAKE_CASE | `DATABASE_URL` |
| API paths | kebab-case | `/api/v1/auth/refresh` |
