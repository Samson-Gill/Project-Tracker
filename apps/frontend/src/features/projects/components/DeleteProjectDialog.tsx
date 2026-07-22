'use client';

import { useRouter } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/shared';
import { ROUTES } from '@/constants/routes';
import { useDeleteProject } from '../hooks';

interface DeleteProjectDialogProps {
  projectId: string;
  projectName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  redirectOnDelete?: boolean;
}

export function DeleteProjectDialog({
  projectId,
  projectName,
  open,
  onOpenChange,
  redirectOnDelete = false,
}: DeleteProjectDialogProps) {
  const router = useRouter();
  const deleteProject = useDeleteProject();

  const handleDelete = async () => {
    try {
      await deleteProject.mutateAsync(projectId);
      onOpenChange(false);

      if (redirectOnDelete) {
        router.push(ROUTES.projects);
      }
    } catch {
      // Toast is shown by the global mutation handler.
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Delete Project</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete <strong>{projectName}</strong>? This action cannot be
            undone and will remove all associated tasks and comments.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={deleteProject.isPending}>
            Cancel
          </Button>
          <LoadingButton
            variant="destructive"
            onClick={handleDelete}
            loading={deleteProject.isPending}
            loadingText="Deleting..."
          >
            Delete Project
          </LoadingButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
