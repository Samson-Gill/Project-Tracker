# Demo Walkthrough

Five-minute script for demonstrating Project Tracker after setup.

## Prerequisites

```bash
npm run setup    # installs, migrates, seeds
npm run dev      # starts frontend :3000 and backend :4000
```

## Demo script (~5 minutes)

### 1. Login (30 sec)

1. Open http://localhost:3000
2. Confirm redirect to `/login`
3. Sign in as `admin@projecttracker.com` / `Password123!`
4. **Show:** Dashboard loads with welcome heading and stat cards

### 2. Dashboard analytics (45 sec)

1. Scroll to charts section
2. **Show:** Project completion, task status, priority distribution, monthly trends
3. Point out recent activity and upcoming deadlines sections

### 3. Project management (90 sec)

1. Navigate to **Projects** via sidebar
2. Click **New Project** — create "Demo Sprint" with status ACTIVE
3. **Show:** Project appears in list with status badge and progress
4. Open project detail — add a team member if seeded users available
5. Edit project description — confirm toast notification

### 4. Task workflow (90 sec)

1. Inside project, create task "Write API docs" with HIGH priority
2. Change status: TODO → IN_PROGRESS → REVIEW → DONE
3. Assign task to a team member
4. Add comment: "Draft complete, ready for review"
5. **Show:** Comment appears with author name and timestamp

### 5. Profile and logout (45 sec)

1. Click profile icon in header — modal shows name, email, ID
2. Navigate to **Profile** page — show edit form and password change section
3. Log out via profile modal
4. **Show:** Redirect to login; visiting `/` redirects unauthenticated users

## Automated demo (CI)

E2E tests in `e2e/` cover the same flows:

```bash
npm run db:migrate:deploy
npm run db:seed
npm run test:e2e
```

| # | Flow | Spec file |
|---|------|-----------|
| 1 | Registration (API) | `e2e/auth.spec.ts` |
| 2 | Login | `e2e/auth.spec.ts` |
| 3 | Protected routes | `e2e/auth.spec.ts` |
| 4 | Create project | `e2e/projects.spec.ts` |
| 5 | Edit project | `e2e/projects.spec.ts` |
| 6 | Delete project | `e2e/projects.spec.ts` |
| 7 | Create task | `e2e/tasks.spec.ts` |
| 8 | Update task status | `e2e/tasks.spec.ts` |
| 9 | Add comment | `e2e/tasks.spec.ts` |
| 10 | Logout | `e2e/auth.spec.ts` |

## Known limitations to mention

- No registration UI (API-only registration)
- API documentation is manual (`docs/api.md`), not OpenAPI-generated
- Dashboard activity is computed at query time, not from an audit log table
