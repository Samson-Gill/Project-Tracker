import { TaskStatus } from '@project-tracker/shared';
import { Badge } from '@/components/ui/badge';
import { TASK_STATUS_LABELS, TASK_STATUS_VARIANTS } from '../constants';

interface TaskStatusBadgeProps {
  status: string;
  className?: string;
}

export function TaskStatusBadge({ status, className }: TaskStatusBadgeProps) {
  const taskStatus = status as TaskStatus;
  const label = TASK_STATUS_LABELS[taskStatus] ?? status;
  const variant = TASK_STATUS_VARIANTS[taskStatus] ?? 'secondary';

  return (
    <Badge variant={variant} className={className}>
      {label}
    </Badge>
  );
}
