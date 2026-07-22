import {
  addProjectMemberSchema,
  createProjectSchema,
  listProjectsQuerySchema,
  updateProjectSchema,
} from '@project-tracker/shared/validators';

describe('project validators', () => {
  it('accepts valid project creation payloads', () => {
    const result = createProjectSchema.safeParse({
      name: 'Website Redesign',
      description: 'Modernize the company website.',
      color: '#3B82F6',
      status: 'ACTIVE',
      startDate: '2026-01-15',
      endDate: '2026-06-30',
      memberIds: ['11111111-1111-1111-1111-111111111111'],
    });

    expect(result.success).toBe(true);
  });

  it('rejects invalid hex colors', () => {
    const result = createProjectSchema.safeParse({
      name: 'Website Redesign',
      color: 'blue',
    });

    expect(result.success).toBe(false);
  });

  it('rejects end dates before start dates', () => {
    const result = createProjectSchema.safeParse({
      name: 'Website Redesign',
      startDate: '2026-06-30',
      endDate: '2026-01-15',
    });

    expect(result.success).toBe(false);
  });

  it('requires at least one field for project updates', () => {
    const result = updateProjectSchema.safeParse({});

    expect(result.success).toBe(false);
  });

  it('accepts valid project update payloads', () => {
    const result = updateProjectSchema.safeParse({
      name: 'Updated Project',
      status: 'ON_HOLD',
      description: null,
    });

    expect(result.success).toBe(true);
  });

  it('applies pagination defaults for project listing', () => {
    const result = listProjectsQuerySchema.safeParse({});

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.page).toBe(1);
      expect(result.data.limit).toBe(20);
      expect(result.data.sortBy).toBe('createdAt');
      expect(result.data.sortOrder).toBe('desc');
    }
  });

  it('accepts filtering and sorting query params', () => {
    const result = listProjectsQuerySchema.safeParse({
      page: 2,
      limit: 10,
      status: 'ACTIVE',
      search: 'website',
      sortBy: 'name',
      sortOrder: 'asc',
    });

    expect(result.success).toBe(true);
  });

  it('validates add member payloads', () => {
    const result = addProjectMemberSchema.safeParse({
      userId: '11111111-1111-1111-1111-111111111111',
    });

    expect(result.success).toBe(true);
  });

  it('rejects invalid member IDs', () => {
    const result = addProjectMemberSchema.safeParse({
      userId: 'not-a-uuid',
    });

    expect(result.success).toBe(false);
  });
});
