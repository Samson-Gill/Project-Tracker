import type { TaskPriority, TaskStatus, User } from '@prisma/client';
import type { SafeTask, SafeTaskAssignee } from '@project-tracker/shared/types';

type TaskAssignee = Pick<User, 'id' | 'firstName' | 'lastName' | 'email' | 'avatar'>;

export type TaskWithRelations = {
  id: string;
  title: string;
  description: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: Date | null;
  assignedToId: string | null;
  projectId: string;
  createdAt: Date;
  updatedAt: Date;
  assignedTo: TaskAssignee | null;
};

function toSafeTaskAssignee(user: TaskAssignee): SafeTaskAssignee {
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    avatar: user.avatar,
  };
}

export function toSafeTask(task: TaskWithRelations): SafeTask {
  return {
    id: task.id,
    title: task.title,
    description: task.description,
    priority: task.priority,
    status: task.status,
    dueDate: task.dueDate?.toISOString() ?? null,
    projectId: task.projectId,
    assignedTo: task.assignedTo ? toSafeTaskAssignee(task.assignedTo) : null,
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
  };
}
