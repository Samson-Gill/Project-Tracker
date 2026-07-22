import { ProjectStatus } from '@project-tracker/shared';
import { Badge } from '@/components/ui/badge';
import { PROJECT_STATUS_LABELS, PROJECT_STATUS_VARIANTS } from '../constants';

interface ProjectStatusBadgeProps {
  status: string;
  className?: string;
}

export function ProjectStatusBadge({ status, className }: ProjectStatusBadgeProps) {
  const projectStatus = status as ProjectStatus;
  const label = PROJECT_STATUS_LABELS[projectStatus] ?? status;
  const variant = PROJECT_STATUS_VARIANTS[projectStatus] ?? 'secondary';

  return (
    <Badge variant={variant} className={className}>
      {label}
    </Badge>
  );
}
