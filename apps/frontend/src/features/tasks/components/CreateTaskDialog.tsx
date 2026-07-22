'use client';

import { useState } from 'react';
import type { SafeProjectMember } from '@project-tracker/shared/types';
import type { CreateTaskInput } from '@project-tracker/shared/validators';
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
import { useCreateTask } from '../hooks';
import { TaskFormFields, useTaskForm } from './TaskFormFields';

interface CreateTaskDialogProps {
  projectId: string;
  members: SafeProjectMember[];
  trigger: React.ReactNode;
  onSuccess?: (taskId: string) => void;
}

export function CreateTaskDialog({
  projectId,
  members,
  trigger,
  onSuccess,
}: CreateTaskDialogProps) {
  const [open, setOpen] = useState(false);
  const createTask = useCreateTask();
  const form = useTaskForm();

  const onSubmit = async (values: CreateTaskInput) => {
    try {
      const task = await createTask.mutateAsync({ projectId, input: values });
      setOpen(false);
      form.reset();
      onSuccess?.(task.id);
    } catch {
      // Toast is shown by the global mutation handler.
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Create Task</DialogTitle>
          <DialogDescription>Add a new task to this project.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <TaskFormFields form={form} idPrefix="create-task" members={members} />
            <DialogFooter>
              <LoadingButton type="submit" loading={createTask.isPending} loadingText="Creating...">
                Create Task
              </LoadingButton>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
