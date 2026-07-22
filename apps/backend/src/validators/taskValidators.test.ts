import {
  assignTaskSchema,
  createTaskSchema,
  listTasksQuerySchema,
  updateTaskSchema,
  updateTaskStatusSchema,
} from '@project-tracker/shared/validators';

describe('task validators', () => {
  it('accepts valid task creation payloads', () => {
    const result = createTaskSchema.safeParse({
      title: 'Design homepage',
      description: 'Create wireframes and mockups.',
      priority: 'HIGH',
      status: 'TODO',
      dueDate: '2026-03-15',
      assignedToId: '11111111-1111-1111-1111-111111111111',
    });

    expect(result.success).toBe(true);
  });

  it('rejects empty task titles', () => {
    const result = createTaskSchema.safeParse({
      title: '   ',
    });

    expect(result.success).toBe(false);
  });

  it('rejects invalid assignee IDs', () => {
    const result = createTaskSchema.safeParse({
      title: 'Design homepage',
      assignedToId: 'not-a-uuid',
    });

    expect(result.success).toBe(false);
  });

  it('requires at least one field for task updates', () => {
    const result = updateTaskSchema.safeParse({});

    expect(result.success).toBe(false);
  });

  it('accepts valid task update payloads', () => {
    const result = updateTaskSchema.safeParse({
      title: 'Updated task',
      priority: 'LOW',
      description: null,
      dueDate: null,
    });

    expect(result.success).toBe(true);
  });

  it('validates status change payloads', () => {
    const result = updateTaskStatusSchema.safeParse({
      status: 'DONE',
    });

    expect(result.success).toBe(true);
  });

  it('rejects invalid status values', () => {
    const result = updateTaskStatusSchema.safeParse({
      status: 'CANCELLED',
    });

    expect(result.success).toBe(false);
  });

  it('validates assign task payloads including unassign', () => {
    const assignResult = assignTaskSchema.safeParse({
      assignedToId: '11111111-1111-1111-1111-111111111111',
    });
    const unassignResult = assignTaskSchema.safeParse({
      assignedToId: null,
    });

    expect(assignResult.success).toBe(true);
    expect(unassignResult.success).toBe(true);
  });

  it('applies pagination defaults for task listing', () => {
    const result = listTasksQuerySchema.safeParse({});

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.page).toBe(1);
      expect(result.data.limit).toBe(20);
      expect(result.data.sortBy).toBe('createdAt');
      expect(result.data.sortOrder).toBe('desc');
    }
  });

  it('accepts filtering, search, and sorting query params', () => {
    const result = listTasksQuerySchema.safeParse({
      page: 2,
      limit: 10,
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      assignedToId: '11111111-1111-1111-1111-111111111111',
      unassigned: 'true',
      overdue: 'true',
      dueDateFrom: '2026-01-01',
      dueDateTo: '2026-12-31',
      search: 'homepage',
      sortBy: 'dueDate',
      sortOrder: 'asc',
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.unassigned).toBe(true);
      expect(result.data.overdue).toBe(true);
    }
  });
});
