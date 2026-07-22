'use client';

import { useState } from 'react';
import { Trash2, UserPlus } from 'lucide-react';
import type { SafeProject, SafeProjectMember } from '@project-tracker/shared/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState, LoadingButton } from '@/components/shared';
import { toast } from '@/lib/toast';
import { formatDate } from '@/utils/formatDate';
import {
  useAddProjectMember,
  useIsAdmin,
  useProjectMembers,
  useRemoveProjectMember,
  useUsers,
} from '../hooks';

interface ProjectMembersCardProps {
  project: SafeProject;
  canManage: boolean;
}

export function ProjectMembersCard({ project, canManage }: ProjectMembersCardProps) {
  const { data: members, isLoading } = useProjectMembers(project.id);
  const isAdmin = useIsAdmin();
  const { data: usersData } = useUsers(isAdmin && canManage);
  const addMember = useAddProjectMember();
  const removeMember = useRemoveProjectMember();
  const [selectedUserId, setSelectedUserId] = useState('');
  const [manualUserId, setManualUserId] = useState('');
  const [removingUserId, setRemovingUserId] = useState<string | null>(null);

  const memberUserIds = new Set((members ?? project.members ?? []).map((member) => member.userId));
  const availableUsers =
    usersData?.items.filter((user) => !memberUserIds.has(user.id) && user.isActive) ?? [];

  const handleAddMember = async () => {
    const userId = isAdmin ? selectedUserId : manualUserId.trim();

    if (!userId) {
      toast.error('Please select or enter a user ID');
      return;
    }

    const selectedUser = usersData?.items.find((user) => user.id === userId);
    const memberPreview: SafeProjectMember | undefined = selectedUser
      ? {
          id: `temp-${userId}`,
          userId: selectedUser.id,
          firstName: selectedUser.firstName,
          lastName: selectedUser.lastName,
          email: selectedUser.email,
          avatar: selectedUser.avatar,
          joinedAt: new Date().toISOString(),
        }
      : undefined;

    try {
      await addMember.mutateAsync({
        projectId: project.id,
        input: { userId },
        memberPreview,
      });
      setSelectedUserId('');
      setManualUserId('');
    } catch {
      // Toast is shown by the global mutation handler.
    }
  };

  const handleRemoveMember = async (userId: string) => {
    setRemovingUserId(userId);

    try {
      await removeMember.mutateAsync({ projectId: project.id, userId });
    } catch {
      // Toast is shown by the global mutation handler.
    } finally {
      setRemovingUserId(null);
    }
  };

  const displayMembers = members ?? project.members ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Project Members</CardTitle>
        <CardDescription>
          {displayMembers.length} member{displayMembers.length === 1 ? '' : 's'} on this project
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {canManage && (
          <div className="flex flex-col gap-2 sm:flex-row">
            {isAdmin ? (
              <Select
                value={selectedUserId}
                onValueChange={setSelectedUserId}
                disabled={addMember.isPending}
              >
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="Select a user to add" />
                </SelectTrigger>
                <SelectContent>
                  {availableUsers.length === 0 ? (
                    <SelectItem value="__none" disabled>
                      No users available
                    </SelectItem>
                  ) : (
                    availableUsers.map((user) => (
                      <SelectItem key={user.id} value={user.id}>
                        {user.firstName} {user.lastName} ({user.email})
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            ) : (
              <Input
                placeholder="Enter user ID (UUID)"
                value={manualUserId}
                onChange={(event) => setManualUserId(event.target.value)}
                className="flex-1"
                disabled={addMember.isPending}
              />
            )}
            <LoadingButton
              onClick={handleAddMember}
              loading={addMember.isPending}
              loadingText="Adding..."
              className="shrink-0"
            >
              <UserPlus className="h-4 w-4" />
              Add Member
            </LoadingButton>
          </div>
        )}

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-14 w-full" />
            ))}
          </div>
        ) : displayMembers.length === 0 ? (
          <EmptyState
            title="No members"
            description="Add team members to collaborate on this project."
            className="border-0 bg-transparent p-4"
          />
        ) : (
          <div className="divide-y rounded-md border">
            {displayMembers.map((member) => {
              const isCreator = member.userId === project.createdById;

              return (
                <div
                  key={member.id}
                  className="flex items-center justify-between gap-4 p-3"
                >
                  <div className="min-w-0">
                    <p className="font-medium">
                      {member.firstName} {member.lastName}
                      {isCreator && (
                        <span className="ml-2 text-xs text-muted-foreground">(Creator)</span>
                      )}
                    </p>
                    <p className="truncate text-sm text-muted-foreground">{member.email}</p>
                    <p className="text-xs text-muted-foreground">
                      Joined {formatDate(member.joinedAt)}
                    </p>
                  </div>
                  {canManage && !isCreator && (
                    <LoadingButton
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveMember(member.userId)}
                      loading={removingUserId === member.userId}
                      className="shrink-0 text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span className="sr-only">Remove member</span>
                    </LoadingButton>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
