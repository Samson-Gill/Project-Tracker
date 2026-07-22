'use client';

import { PageHeader } from '@/components/layout';
import { ErrorFallback, FormSkeleton } from '@/components/shared';
import { useProfile, useProjects } from '@/features/projects/hooks';
import { AssignedProjectsCard } from './AssignedProjectsCard';
import { AssignedTasksCard } from './AssignedTasksCard';
import { ChangePasswordForm } from './ChangePasswordForm';
import { EditProfileForm } from './EditProfileForm';
import { UserInfoCard } from './UserInfoCard';
import { useAssignedTasks } from '../hooks';

const PROFILE_PROJECTS_QUERY = {
  page: 1,
  limit: 20,
  sortBy: 'updatedAt' as const,
  sortOrder: 'desc' as const,
};

export function ProfilePageContent() {
  const { data: profile, isLoading: isProfileLoading, isError, refetch } = useProfile();
  const { data: projectsData, isLoading: isProjectsLoading } = useProjects(PROFILE_PROJECTS_QUERY);
  const { tasks, isLoading: isTasksLoading } = useAssignedTasks(profile?.id, projectsData?.items);

  if (isProfileLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Profile" description="Manage your account and view your assignments." />
        <div className="grid gap-6 lg:grid-cols-3">
          <FormSkeleton fields={3} />
          <div className="space-y-6 lg:col-span-2">
            <FormSkeleton fields={4} />
            <FormSkeleton fields={3} />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !profile) {
    return (
      <ErrorFallback
        title="Unable to load profile"
        message="We couldn't fetch your profile. Make sure you're signed in and the API is running."
        reset={() => refetch()}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile"
        description="Manage your account and view your assignments."
      />

      <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
        <UserInfoCard user={profile} />
        <div className="flex flex-col gap-6 lg:col-span-2">
          <EditProfileForm user={profile} />
          <ChangePasswordForm user={profile} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <AssignedProjectsCard
          projects={projectsData?.items}
          isLoading={isProjectsLoading}
        />
        <AssignedTasksCard tasks={tasks} isLoading={isProjectsLoading || isTasksLoading} />
      </div>
    </div>
  );
}
