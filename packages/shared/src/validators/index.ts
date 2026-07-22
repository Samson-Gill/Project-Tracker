import { z } from 'zod';

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password must be at most 128 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')
  .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character');

export const registerSchema = z.object({
  firstName: z.string().trim().min(1, 'First name is required').max(50),
  lastName: z.string().trim().min(1, 'Last name is required').max(50),
  email: z.string().trim().email('Invalid email address').max(255),
  password: passwordSchema,
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});

export type PaginationInput = z.infer<typeof paginationSchema>;

export const idParamSchema = z.object({
  id: z.string().uuid('Invalid ID format'),
});

export type IdParamInput = z.infer<typeof idParamSchema>;

export const updateUserSchema = z
  .object({
    firstName: z.string().trim().min(1, 'First name is required').max(50).optional(),
    lastName: z.string().trim().min(1, 'Last name is required').max(50).optional(),
    email: z.string().trim().email('Invalid email address').max(255).optional(),
    avatar: z.union([z.string().url('Invalid avatar URL').max(2048), z.null()]).optional(),
    role: z.enum(['ADMIN', 'MEMBER']).optional(),
    isActive: z.boolean().optional(),
    currentPassword: z.string().min(1, 'Current password is required').optional(),
    newPassword: passwordSchema.optional(),
  })
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: 'At least one field must be provided',
  })
  .refine((data) => !data.currentPassword || data.newPassword, {
    message: 'New password is required when current password is provided',
    path: ['newPassword'],
  });

export type UpdateUserInput = z.infer<typeof updateUserSchema>;

const avatarUrlSchema = z.union([
  z.literal(''),
  z.string().url('Invalid avatar URL').max(2048),
]);

export const updateProfileFormSchema = z.object({
  firstName: z.string().trim().min(1, 'First name is required').max(50),
  lastName: z.string().trim().min(1, 'Last name is required').max(50),
  avatar: avatarUrlSchema.optional(),
});

export type UpdateProfileFormInput = z.infer<typeof updateProfileFormSchema>;

export const changePasswordFormSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type ChangePasswordFormInput = z.infer<typeof changePasswordFormSchema>;

const userRoleSchema = z.enum(['ADMIN', 'MEMBER']);

export const listUsersQuerySchema = paginationSchema.extend({
  search: z.string().trim().max(100).optional(),
  role: userRoleSchema.optional(),
  isActive: z
    .enum(['true', 'false'])
    .transform((value) => value === 'true')
    .optional(),
  sortBy: z.enum(['firstName', 'lastName', 'email', 'role', 'createdAt', 'updatedAt']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export type ListUsersQueryInput = z.infer<typeof listUsersQuerySchema>;

const projectStatusSchema = z.enum(['PLANNING', 'ACTIVE', 'ON_HOLD', 'COMPLETED']);

const hexColorSchema = z
  .string()
  .regex(/^#[0-9A-Fa-f]{6}$/, 'Color must be a valid hex color (e.g. #3B82F6)');

const dateStringSchema = z
  .string()
  .datetime({ message: 'Invalid date format' })
  .or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'));

function validateDateRange(
  data: { startDate?: string | null; endDate?: string | null },
  ctx: z.RefinementCtx,
): void {
  if (data.startDate && data.endDate) {
    const start = new Date(data.startDate);
    const end = new Date(data.endDate);

    if (end < start) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'End date must be on or after start date',
        path: ['endDate'],
      });
    }
  }
}

export const createProjectSchema = z
  .object({
    name: z.string().trim().min(1, 'Project name is required').max(100),
    description: z.string().trim().max(2000).optional().nullable(),
    color: hexColorSchema.optional().nullable(),
    status: projectStatusSchema.optional(),
    startDate: dateStringSchema.optional().nullable(),
    endDate: dateStringSchema.optional().nullable(),
    memberIds: z.array(z.string().uuid('Invalid member ID')).max(50).optional(),
  })
  .superRefine(validateDateRange);

export type CreateProjectInput = z.infer<typeof createProjectSchema>;

export const updateProjectSchema = z
  .object({
    name: z.string().trim().min(1, 'Project name is required').max(100).optional(),
    description: z.union([z.string().trim().max(2000), z.null()]).optional(),
    color: z.union([hexColorSchema, z.null()]).optional(),
    status: projectStatusSchema.optional(),
    startDate: z.union([dateStringSchema, z.null()]).optional(),
    endDate: z.union([dateStringSchema, z.null()]).optional(),
  })
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: 'At least one field must be provided',
  })
  .superRefine(validateDateRange);

export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;

export const listProjectsQuerySchema = paginationSchema.extend({
  status: projectStatusSchema.optional(),
  search: z.string().trim().max(100).optional(),
  sortBy: z
    .enum(['name', 'status', 'createdAt', 'updatedAt', 'startDate', 'endDate'])
    .default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export type ListProjectsQueryInput = z.infer<typeof listProjectsQuerySchema>;

export const addProjectMemberSchema = z.object({
  userId: z.string().uuid('Invalid user ID'),
});

export type AddProjectMemberInput = z.infer<typeof addProjectMemberSchema>;

export const projectMemberParamSchema = z.object({
  id: z.string().uuid('Invalid project ID'),
  userId: z.string().uuid('Invalid user ID'),
});

export type ProjectMemberParamInput = z.infer<typeof projectMemberParamSchema>;

const taskStatusSchema = z.enum(['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE']);
const taskPrioritySchema = z.enum(['LOW', 'MEDIUM', 'HIGH']);

export const createTaskSchema = z.object({
  title: z.string().trim().min(1, 'Task title is required').max(200),
  description: z.string().trim().max(5000).optional().nullable(),
  priority: taskPrioritySchema.optional(),
  status: taskStatusSchema.optional(),
  dueDate: dateStringSchema.optional().nullable(),
  assignedToId: z.string().uuid('Invalid assignee ID').optional().nullable(),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;

export const updateTaskSchema = z
  .object({
    title: z.string().trim().min(1, 'Task title is required').max(200).optional(),
    description: z.union([z.string().trim().max(5000), z.null()]).optional(),
    priority: taskPrioritySchema.optional(),
    status: taskStatusSchema.optional(),
    dueDate: z.union([dateStringSchema, z.null()]).optional(),
    assignedToId: z.union([z.string().uuid('Invalid assignee ID'), z.null()]).optional(),
  })
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: 'At least one field must be provided',
  });

export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;

export const updateTaskStatusSchema = z.object({
  status: taskStatusSchema,
});

export type UpdateTaskStatusInput = z.infer<typeof updateTaskStatusSchema>;

export const assignTaskSchema = z.object({
  assignedToId: z.union([z.string().uuid('Invalid assignee ID'), z.null()]),
});

export type AssignTaskInput = z.infer<typeof assignTaskSchema>;

export const listTasksQuerySchema = paginationSchema.extend({
  status: taskStatusSchema.optional(),
  priority: taskPrioritySchema.optional(),
  assignedToId: z.string().uuid('Invalid assignee ID').optional(),
  unassigned: z
    .enum(['true', 'false'])
    .transform((value) => value === 'true')
    .optional(),
  overdue: z
    .enum(['true', 'false'])
    .transform((value) => value === 'true')
    .optional(),
  dueDateFrom: dateStringSchema.optional(),
  dueDateTo: dateStringSchema.optional(),
  search: z.string().trim().max(100).optional(),
  sortBy: z
    .enum(['title', 'status', 'priority', 'dueDate', 'createdAt', 'updatedAt'])
    .default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export type ListTasksQueryInput = z.infer<typeof listTasksQuerySchema>;

export const taskParamSchema = z.object({
  id: z.string().uuid('Invalid project ID'),
  taskId: z.string().uuid('Invalid task ID'),
});

export type TaskParamInput = z.infer<typeof taskParamSchema>;

export const createCommentSchema = z.object({
  message: z.string().trim().min(1, 'Comment message is required').max(5000),
});

export type CreateCommentInput = z.infer<typeof createCommentSchema>;

export const listCommentsQuerySchema = paginationSchema.extend({
  search: z.string().trim().max(100).optional(),
  sortBy: z.enum(['createdAt', 'updatedAt']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export type ListCommentsQueryInput = z.infer<typeof listCommentsQuerySchema>;

export const commentParamSchema = z.object({
  id: z.string().uuid('Invalid project ID'),
  taskId: z.string().uuid('Invalid task ID'),
  commentId: z.string().uuid('Invalid comment ID'),
});

export type CommentParamInput = z.infer<typeof commentParamSchema>;
