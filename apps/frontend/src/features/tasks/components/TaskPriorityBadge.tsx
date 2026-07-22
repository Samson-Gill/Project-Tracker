import { TaskPriority } from '@project-tracker/shared';
import { Badge } from '@/components/ui/badge';
import { TASK_PRIORITY_LABELS, TASK_PRIORITY_VARIANTS } from '../constants';

interface TaskPriorityBadgeProps {
  priority: string;
  className?: string;
}

export function TaskPriorityBadge({ priority, className }: TaskPriorityBadgeProps) {
  const taskPriority = priority as TaskPriority;
  const label = TASK_PRIORITY_LABELS[taskPriority] ?? priority;
  const variant = TASK_PRIORITY_VARIANTS[taskPriority] ?? 'secondary';

  return (
    <Badge variant={variant} className={className}>
      {label}
    </Badge>
  );
}
