'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { LoadingButton } from '@/components/shared';
import { useCreateProject } from '../hooks';
import { ProjectFormFields, useProjectForm } from './ProjectFormFields';
import type { CreateProjectInput } from '@project-tracker/shared/validators';

interface CreateProjectDialogProps {
  trigger: React.ReactNode;
  onSuccess?: (projectId: string) => void;
}

export function CreateProjectDialog({ trigger, onSuccess }: CreateProjectDialogProps) {
  const [open, setOpen] = useState(false);
  const createProject = useCreateProject();
  const form = useProjectForm();

  const onSubmit = async (values: CreateProjectInput) => {
    try {
      const project = await createProject.mutateAsync(values);
      setOpen(false);
      form.reset();
      onSuccess?.(project.id);
    } catch {
      // Toast is shown by the global mutation handler.
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Create Project</DialogTitle>
          <DialogDescription>Add a new project to your workspace.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <ProjectFormFields form={form} idPrefix="create-project" />
            <DialogFooter>
              <LoadingButton
                type="submit"
                loading={createProject.isPending}
                loadingText="Creating..."
              >
                Create Project
              </LoadingButton>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
