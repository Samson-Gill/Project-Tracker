import { Suspense } from 'react';
import { ProjectsPageContent } from '@/features/projects';
import { TableSkeleton } from '@/components/shared/PageSkeleton';

export default function ProjectsPage() {
  return (
    <Suspense fallback={<TableSkeleton rows={5} />}>
      <ProjectsPageContent />
    </Suspense>
  );
}
