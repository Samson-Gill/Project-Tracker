import { Suspense } from 'react';
import dynamic from 'next/dynamic';
import { FormSkeleton } from '@/components/shared/PageSkeleton';

const ProjectDetailPageContent = dynamic(
  () =>
    import('@/features/projects/components/ProjectDetailPageContent').then(
      (mod) => mod.ProjectDetailPageContent,
    ),
  {
    loading: () => (
      <div className="space-y-6">
        <FormSkeleton />
      </div>
    ),
  },
);

interface ProjectDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { id } = await params;

  return (
    <Suspense fallback={<FormSkeleton />}>
      <ProjectDetailPageContent projectId={id} />
    </Suspense>
  );
}
