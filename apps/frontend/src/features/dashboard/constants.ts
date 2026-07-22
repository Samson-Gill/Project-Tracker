import { ProjectStatus, TaskPriority, TaskStatus } from '@project-tracker/shared';

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  [ProjectStatus.PLANNING]: 'Planning',
  [ProjectStatus.ACTIVE]: 'Active',
  [ProjectStatus.ON_HOLD]: 'On Hold',
  [ProjectStatus.COMPLETED]: 'Completed',
};

export const PROJECT_STATUS_VARIANTS: Record<
  ProjectStatus,
  'default' | 'secondary' | 'outline' | 'destructive'
> = {
  [ProjectStatus.PLANNING]: 'secondary',
  [ProjectStatus.ACTIVE]: 'default',
  [ProjectStatus.ON_HOLD]: 'secondary',
  [ProjectStatus.COMPLETED]: 'outline',
};

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  [TaskStatus.TODO]: 'To Do',
  [TaskStatus.IN_PROGRESS]: 'In Progress',
  [TaskStatus.REVIEW]: 'Review',
  [TaskStatus.DONE]: 'Done',
};

export const TASK_STATUS_VARIANTS: Record<
  TaskStatus,
  'default' | 'secondary' | 'outline' | 'destructive'
> = {
  [TaskStatus.TODO]: 'secondary',
  [TaskStatus.IN_PROGRESS]: 'default',
  [TaskStatus.REVIEW]: 'outline',
  [TaskStatus.DONE]: 'outline',
};

export const TASK_PRIORITY_LABELS: Record<TaskPriority, string> = {
  [TaskPriority.LOW]: 'Low',
  [TaskPriority.MEDIUM]: 'Medium',
  [TaskPriority.HIGH]: 'High',
};

export const TASK_PRIORITY_VARIANTS: Record<
  TaskPriority,
  'default' | 'secondary' | 'outline' | 'destructive'
> = {
  [TaskPriority.LOW]: 'secondary',
  [TaskPriority.MEDIUM]: 'outline',
  [TaskPriority.HIGH]: 'destructive',
};
