# API Reference

Base URL: `http://localhost:4000/api/v1`

Health check (unversioned): `GET http://localhost:4000/health`

## Response Format

All API responses use a standard envelope:

```json
{
  "success": true,
  "data": { },
  "message": "Optional success message"
}
```

Error responses:

```json
{
  "success": false,
  "error": "Error message",
  "details": {
    "fieldName": ["Validation error message"]
  }
}
```

Paginated list responses wrap items in:

```json
{
  "success": true,
  "data": {
    "items": [],
    "total": 100,
    "page": 1,
    "limit": 20,
    "totalPages": 5
  }
}
```

## Authentication

Protected endpoints require:

```
Authorization: Bearer <accessToken>
```

Login and refresh endpoints set an httpOnly cookie for the refresh token. Include credentials in requests:

```
credentials: 'include'  // or Axios withCredentials: true
```

---

## Health

### `GET /health`

No authentication required.

**Response:**

```json
{
  "success": true,
  "data": {
    "status": "ok",
    "timestamp": "2026-07-22T12:00:00.000Z",
    "uptime": 3600,
    "database": "connected"
  }
}
```

---

## Auth (`/api/v1/auth`)

### `POST /auth/register`

Register a new user.

**Body:**

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `firstName` | string | Yes | 1–50 chars |
| `lastName` | string | Yes | 1–50 chars |
| `email` | string | Yes | Valid email, max 255 |
| `password` | string | Yes | Min 8 chars, uppercase, lowercase, number, special char |

**Response:** `201` — `{ user: SafeUser, accessToken: string }`

### `POST /auth/login`

Authenticate and receive tokens.

**Body:**

| Field | Type | Required |
|-------|------|----------|
| `email` | string | Yes |
| `password` | string | Yes |

**Response:** `200` — `{ user: SafeUser, accessToken: string }` + refresh token cookie

### `POST /auth/logout`

Revoke refresh token and clear cookie.

**Response:** `200` — `{ message: "Logged out successfully" }`

### `POST /auth/refresh`

Rotate refresh token and issue new access token. Requires refresh token cookie.

**Response:** `200` — `{ accessToken: string }` + new refresh token cookie

### `GET /auth/profile`

Get the authenticated user's profile.

**Auth:** Required

**Response:** `200` — `SafeUser`

---

## Users (`/api/v1/users`)

### `GET /users`

List all users. **Admin only.**

**Query parameters:**

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `page` | number | 1 | Page number |
| `limit` | number | 20 | Items per page (max 100) |
| `search` | string | — | Search by name or email |
| `role` | string | — | `ADMIN` or `MEMBER` |
| `isActive` | boolean | — | Filter by active status |
| `sortBy` | string | `createdAt` | `firstName`, `lastName`, `email`, `role`, `createdAt`, `updatedAt` |
| `sortOrder` | string | `desc` | `asc` or `desc` |

**Response:** `200` — Paginated `SafeUser[]`

### `GET /users/:id`

Get user by ID.

**Auth:** Required (own profile or admin)

**Response:** `200` — `SafeUser`

### `PUT /users/:id`

Update user profile, change password, or update role.

**Auth:** Required (own profile or admin for role changes)

**Body (at least one field):**

| Field | Type | Description |
|-------|------|-------------|
| `firstName` | string | 1–50 chars |
| `lastName` | string | 1–50 chars |
| `email` | string | Valid email |
| `avatar` | string \| null | Valid URL or null |
| `role` | string | `ADMIN` or `MEMBER` (admin only) |
| `isActive` | boolean | Admin only |
| `currentPassword` | string | Required with `newPassword` |
| `newPassword` | string | Password rules apply |

**Response:** `200` — `SafeUser`

### `DELETE /users/:id`

Delete a user. **Admin only.**

**Response:** `200` — `{ message: "User deleted successfully" }`

---

## Projects (`/api/v1/projects`)

### `GET /projects`

List projects. Members see only their projects; admins see all.

**Query parameters:**

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `page` | number | 1 | Page number |
| `limit` | number | 20 | Items per page |
| `status` | string | — | `PLANNING`, `ACTIVE`, `ON_HOLD`, `COMPLETED` |
| `search` | string | — | Search by name |
| `sortBy` | string | `createdAt` | `name`, `status`, `createdAt`, `updatedAt`, `startDate`, `endDate` |
| `sortOrder` | string | `desc` | `asc` or `desc` |

**Response:** `200` — Paginated `SafeProject[]`

### `POST /projects`

Create a project.

**Body:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | Yes | 1–100 chars |
| `description` | string | No | Max 2000 chars |
| `color` | string | No | Hex color (e.g. `#3B82F6`) |
| `status` | string | No | Project status enum |
| `startDate` | string | No | ISO date or `YYYY-MM-DD` |
| `endDate` | string | No | Must be >= startDate |
| `memberIds` | string[] | No | UUIDs of users to add |

**Response:** `201` — `SafeProject`

### `GET /projects/:id`

Get project details with members and progress.

**Response:** `200` — `SafeProject`

### `PUT /projects/:id`

Update a project.

**Body:** Same fields as create (all optional, at least one required).

**Response:** `200` — `SafeProject`

### `DELETE /projects/:id`

Delete a project and all associated tasks and comments.

**Response:** `200` — `{ message: "Project deleted successfully" }`

### `GET /projects/:id/members`

List project members.

**Response:** `200` — `SafeProjectMember[]`

### `POST /projects/:id/members`

Add a member to a project.

**Body:**

| Field | Type | Required |
|-------|------|----------|
| `userId` | string (UUID) | Yes |

**Response:** `201` — `SafeProjectMember`

### `DELETE /projects/:id/members/:userId`

Remove a member from a project.

**Response:** `200` — `{ message: "Member removed successfully" }`

---

## Tasks (`/api/v1/projects/:id/tasks`)

### `GET /projects/:id/tasks`

List tasks in a project.

**Query parameters:**

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `page` | number | 1 | Page number |
| `limit` | number | 20 | Items per page |
| `status` | string | — | `TODO`, `IN_PROGRESS`, `REVIEW`, `DONE` |
| `priority` | string | — | `LOW`, `MEDIUM`, `HIGH` |
| `assignedToId` | string | — | Filter by assignee UUID |
| `unassigned` | boolean | — | Filter unassigned tasks |
| `overdue` | boolean | — | Filter overdue tasks |
| `dueDateFrom` | string | — | Due date range start |
| `dueDateTo` | string | — | Due date range end |
| `search` | string | — | Search by title |
| `sortBy` | string | `createdAt` | `title`, `status`, `priority`, `dueDate`, `createdAt`, `updatedAt` |
| `sortOrder` | string | `desc` | `asc` or `desc` |

**Response:** `200` — Paginated `SafeTask[]`

### `POST /projects/:id/tasks`

Create a task.

**Body:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `title` | string | Yes | 1–200 chars |
| `description` | string | No | Max 5000 chars |
| `priority` | string | No | `LOW`, `MEDIUM`, `HIGH` |
| `status` | string | No | Task status enum |
| `dueDate` | string | No | ISO date or `YYYY-MM-DD` |
| `assignedToId` | string | No | Assignee UUID |

**Response:** `201` — `SafeTask`

### `GET /projects/:id/tasks/:taskId`

Get task details.

**Response:** `200` — `SafeTask`

### `PUT /projects/:id/tasks/:taskId`

Update a task.

**Body:** Same fields as create (all optional, at least one required).

**Response:** `200` — `SafeTask`

### `PATCH /projects/:id/tasks/:taskId/status`

Update task status only.

**Body:**

| Field | Type | Required |
|-------|------|----------|
| `status` | string | Yes — `TODO`, `IN_PROGRESS`, `REVIEW`, `DONE` |

**Response:** `200` — `SafeTask`

### `PATCH /projects/:id/tasks/:taskId/assign`

Assign or unassign a task.

**Body:**

| Field | Type | Required |
|-------|------|----------|
| `assignedToId` | string \| null | Yes — UUID or null to unassign |

**Response:** `200` — `SafeTask`

### `DELETE /projects/:id/tasks/:taskId`

Delete a task.

**Response:** `200` — `{ message: "Task deleted successfully" }`

---

## Comments (`/api/v1/projects/:id/tasks/:taskId/comments`)

### `GET /projects/:id/tasks/:taskId/comments`

List comments on a task.

**Query parameters:**

| Param | Type | Default |
|-------|------|---------|
| `page` | number | 1 |
| `limit` | number | 20 |
| `search` | string | — |
| `sortBy` | string | `createdAt` |
| `sortOrder` | string | `desc` |

**Response:** `200` — Paginated `SafeComment[]`

### `POST /projects/:id/tasks/:taskId/comments`

Add a comment.

**Body:**

| Field | Type | Required |
|-------|------|----------|
| `message` | string | Yes — 1–5000 chars |

**Response:** `201` — `SafeComment`

### `DELETE /projects/:id/tasks/:taskId/comments/:commentId`

Delete a comment.

**Response:** `200` — `{ message: "Comment deleted successfully" }`

---

## Dashboard (`/api/v1/dashboard`)

### `GET /dashboard`

Get dashboard analytics and summary data.

**Auth:** Required

**Response:** `200` — `DashboardResponse`

```json
{
  "statistics": {
    "totalProjects": 5,
    "activeProjects": 2,
    "totalTasks": 20,
    "tasksInProgress": 4,
    "completedTasks": 8,
    "overdueTasks": 1,
    "teamMembers": 4
  },
  "charts": {
    "projectCompletion": [{ "key": "ACTIVE", "label": "Active", "value": 2, "color": "#..." }],
    "taskStatus": [{ "key": "TODO", "label": "To Do", "value": 5, "color": "#..." }],
    "priority": [{ "key": "HIGH", "label": "High", "value": 6, "color": "#..." }],
    "monthlyCompletedTasks": [{ "month": "2026-01", "count": 3 }]
  },
  "recentProjects": [],
  "recentTasks": [],
  "upcomingDeadlines": [],
  "recentActivity": []
}
```

---

## HTTP Status Codes

| Code | Meaning |
|------|---------|
| `200` | Success |
| `201` | Created |
| `400` | Validation error |
| `401` | Unauthorized (missing/invalid token) |
| `403` | Forbidden (insufficient permissions) |
| `404` | Resource not found |
| `409` | Conflict (e.g. duplicate email) |
| `429` | Rate limit exceeded |
| `500` | Internal server error |

## Rate Limiting

Default: **100 requests per 15 minutes** per IP. Configurable via `RATE_LIMIT_WINDOW_MS` and `RATE_LIMIT_MAX`.

## Error Codes

Common error messages:

| Error | Cause |
|-------|-------|
| `Invalid email or password` | Wrong credentials on login |
| `Email already in use` | Duplicate email on register/update |
| `Unauthorized` | Missing or expired access token |
| `Forbidden` | Insufficient role or project access |
| `Not found` | Resource does not exist or user lacks access |
