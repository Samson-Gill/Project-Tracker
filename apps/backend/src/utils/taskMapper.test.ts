import { toSafeTask } from './taskMapper';

describe('taskMapper', () => {
  const baseTask = {
    id: '11111111-1111-1111-1111-111111111111',
    title: 'Design homepage',
    description: 'Create wireframes and mockups.',
    priority: 'HIGH' as const,
    status: 'IN_PROGRESS' as const,
    dueDate: new Date('2026-03-15T00:00:00.000Z'),
    assignedToId: '22222222-2222-2222-2222-222222222222',
    projectId: '33333333-3333-3333-3333-333333333333',
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-02T00:00:00.000Z'),
    assignedTo: {
      id: '22222222-2222-2222-2222-222222222222',
      firstName: 'Jordan',
      lastName: 'Lee',
      email: 'jordan@example.com',
      avatar: null,
    },
  };

  it('maps a task with assignee to SafeTask', () => {
    const result = toSafeTask(baseTask);

    expect(result.id).toBe(baseTask.id);
    expect(result.title).toBe('Design homepage');
    expect(result.priority).toBe('HIGH');
    expect(result.status).toBe('IN_PROGRESS');
    expect(result.dueDate).toBe('2026-03-15T00:00:00.000Z');
    expect(result.projectId).toBe(baseTask.projectId);
    expect(result.assignedTo).toEqual({
      id: '22222222-2222-2222-2222-222222222222',
      firstName: 'Jordan',
      lastName: 'Lee',
      email: 'jordan@example.com',
      avatar: null,
    });
    expect(result.createdAt).toBe('2026-01-01T00:00:00.000Z');
    expect(result.updatedAt).toBe('2026-01-02T00:00:00.000Z');
  });

  it('maps unassigned tasks with null assignee and due date', () => {
    const result = toSafeTask({
      ...baseTask,
      dueDate: null,
      assignedToId: null,
      assignedTo: null,
    });

    expect(result.dueDate).toBeNull();
    expect(result.assignedTo).toBeNull();
  });
});
