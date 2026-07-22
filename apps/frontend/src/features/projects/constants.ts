import { ProjectStatus } from '@project-tracker/shared';

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  [ProjectStatus.PLANNING]: 'Planning',
  [ProjectStatus.ACTIVE]: 'Active',
  [ProjectStatus.ON_HOLD]: 'On Hold',
  [ProjectStatus.COMPLETED]: 'Completed',
};

export const PROJECT_STATUS_VARIANTS: Record<
  ProjectStatus,
  'default' | 'secondary' | 'outline' | 'destructive' | 'success' | 'warning' | 'danger' | 'consumed'
> = {
  [ProjectStatus.PLANNING]: 'secondary',
  [ProjectStatus.ACTIVE]: 'success',
  [ProjectStatus.ON_HOLD]: 'warning',
  [ProjectStatus.COMPLETED]: 'consumed',
};

export const PROJECT_COLOR_PRESETS = [
  '#DE1186',
  '#3E2B82',
  '#001EB5',
  '#39AFD5',
  '#009531',
  '#FFAF00',
  '#FF0000',
  '#B70634',
  '#2E1C41',
] as const;

export const DEFAULT_PROJECTS_PAGE_SIZE = 10;
