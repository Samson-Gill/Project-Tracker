'use client';

import { useEffect } from 'react';
import type { SafeProject } from '@project-tracker/shared/types';
import type { UpdateProjectInput } from '@project-tracker/shared/validators';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { LoadingButton } from '@/components/shared';
import { useUpdateProject } from '../hooks';
import { ProjectFormFields, useProjectForm } from './ProjectFormFields';

interface EditProjectDialogProps {
  project: SafeProject;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditProjectDialog({ project, open, onOpenChange }: EditProjectDialogProps) {
  const updateProject = useUpdateProject();
  const form = useProjectForm({
    name: project.name,
    description: project.description,
    status: project.status as UpdateProjectInput['status'],
    color: project.color,
    startDate: project.startDate,
    endDate: project.endDate,
  });

  useEffect(() => {
    if (open) {
      form.reset({
        name: project.name,
        description: project.description ?? '',
        status: project.status as UpdateProjectInput['status'],
        color: project.color,
        startDate: project.startDate,
        endDate: project.endDate,
      });
    }
  }, [open, project, form]);

  const onSubmit = async (values: UpdateProjectInput) => {
    try {
      await updateProject.mutateAsync({ id: project.id, input: values });
      onOpenChange(false);
    } catch {
      // Toast is shown by the global mutation handler.
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit Project</DialogTitle>
          <DialogDescription>Update project details and settings.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <ProjectFormFields form={form} idPrefix="edit-project" />
            <DialogFooter>
              <LoadingButton
                type="submit"
                loading={updateProject.isPending}
                loadingText="Saving..."
              >
                Save Changes
              </LoadingButton>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
