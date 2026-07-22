'use client';

import { useEffect } from 'react';
import type { SafeProjectMember, SafeTask } from '@project-tracker/shared/types';
import type { UpdateTaskInput } from '@project-tracker/shared/validators';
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
import { useUpdateTask } from '../hooks';
import { memberToAssignee } from '../utils/assignee';
import { TaskFormFields, useTaskForm } from './TaskFormFields';

interface EditTaskDialogProps {
  projectId: string;
  task: SafeTask;
  members: SafeProjectMember[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditTaskDialog({
  projectId,
  task,
  members,
  open,
  onOpenChange,
}: EditTaskDialogProps) {
  const updateTask = useUpdateTask();
  const form = useTaskForm({
    title: task.title,
    description: task.description,
    priority: task.priority as UpdateTaskInput['priority'],
    status: task.status as UpdateTaskInput['status'],
    dueDate: task.dueDate,
    assignedToId: task.assignedTo?.id ?? null,
  });

  useEffect(() => {
    if (open) {
      form.reset({
        title: task.title,
        description: task.description ?? '',
        priority: task.priority as UpdateTaskInput['priority'],
        status: task.status as UpdateTaskInput['status'],
        dueDate: task.dueDate,
        assignedToId: task.assignedTo?.id ?? null,
      });
    }
  }, [open, task, form]);

  const onSubmit = async (values: UpdateTaskInput) => {
    const assigneeMember = values.assignedToId
      ? members.find((member) => member.userId === values.assignedToId)
      : null;

    try {
      await updateTask.mutateAsync({
        projectId,
        taskId: task.id,
        input: values,
        assigneePreview: assigneeMember ? memberToAssignee(assigneeMember) : null,
      });
      onOpenChange(false);
    } catch {
      // Toast is shown by the global mutation handler.
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit Task</DialogTitle>
          <DialogDescription>Update task details and assignment.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <TaskFormFields form={form} idPrefix="edit-task" members={members} />
            <DialogFooter>
              <LoadingButton type="submit" loading={updateTask.isPending} loadingText="Saving...">
                Save Changes
              </LoadingButton>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
