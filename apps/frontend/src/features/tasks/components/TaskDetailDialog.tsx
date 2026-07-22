'use client';

import { Loader2, Pencil } from 'lucide-react';
import { TaskPriority, TaskStatus } from '@project-tracker/shared';
import type { SafeProjectMember, SafeTask } from '@project-tracker/shared/types';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { formatDate } from '@/utils/formatDate';
import { TASK_PRIORITY_LABELS, TASK_STATUS_LABELS } from '../constants';
import { useAssignTask, useChangeTaskStatus, useTask, useUpdateTask } from '../hooks';
import { formatAssigneeName, memberToAssignee } from '../utils/assignee';
import { TaskComments } from './TaskComments';
import { TaskPriorityBadge } from './TaskPriorityBadge';
import { TaskStatusBadge } from './TaskStatusBadge';

interface TaskDetailDialogProps {
  projectId: string;
  task: SafeTask | null;
  members: SafeProjectMember[];
  canManage: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit?: (task: SafeTask) => void;
  onDelete?: (task: SafeTask) => void;
}

const UNASSIGNED_VALUE = '__unassigned__';

export function TaskDetailDialog({
  projectId,
  task,
  members,
  canManage,
  open,
  onOpenChange,
  onEdit,
}: TaskDetailDialogProps) {
  const { data: liveTask } = useTask(projectId, task?.id ?? '', open && Boolean(task?.id));
  const displayTask = liveTask ?? task;

  const changeStatus = useChangeTaskStatus();
  const assignTask = useAssignTask();
  const updateTask = useUpdateTask();

  const isUpdating =
    changeStatus.isPending || assignTask.isPending || updateTask.isPending;

  if (!displayTask) {
    return null;
  }

  const handleStatusChange = async (status: TaskStatus) => {
    if (displayTask.status === status) return;

    try {
      await changeStatus.mutateAsync({
        projectId,
        taskId: displayTask.id,
        input: { status },
      });
    } catch {
      // Toast is shown by the global mutation handler.
    }
  };

  const handlePriorityChange = async (priority: TaskPriority) => {
    if (displayTask.priority === priority) return;

    try {
      await updateTask.mutateAsync({
        projectId,
        taskId: displayTask.id,
        input: { priority },
      });
    } catch {
      // Toast is shown by the global mutation handler.
    }
  };

  const handleAssigneeChange = async (value: string) => {
    const assignedToId = value === UNASSIGNED_VALUE ? null : value;
    const currentId = displayTask.assignedTo?.id ?? null;

    if (assignedToId === currentId) return;

    const member = assignedToId ? members.find((item) => item.userId === assignedToId) : null;

    try {
      await assignTask.mutateAsync({
        projectId,
        taskId: displayTask.id,
        input: { assignedToId },
        assigneePreview: member ? memberToAssignee(member) : null,
      });
    } catch {
      // Toast is shown by the global mutation handler.
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1 pr-8">
              <DialogTitle>{displayTask.title}</DialogTitle>
              <DialogDescription>
                {displayTask.description || 'No description provided.'}
              </DialogDescription>
            </div>
            {canManage && (
              <div className="flex shrink-0 gap-2">
                {onEdit && (
                  <Button variant="outline" size="sm" onClick={() => onEdit(displayTask)}>
                    <Pencil className="h-4 w-4" />
                    Edit
                  </Button>
                )}
              </div>
            )}
          </div>
        </DialogHeader>

        {isUpdating && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Saving changes...
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Status</p>
            {canManage ? (
              <Select
                value={displayTask.status}
                onValueChange={(value) => handleStatusChange(value as TaskStatus)}
                disabled={isUpdating}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(TaskStatus).map((status) => (
                    <SelectItem key={status} value={status}>
                      {TASK_STATUS_LABELS[status]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <TaskStatusBadge status={displayTask.status} />
            )}
          </div>

          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Priority</p>
            {canManage ? (
              <Select
                value={displayTask.priority}
                onValueChange={(value) => handlePriorityChange(value as TaskPriority)}
                disabled={isUpdating}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(TaskPriority).map((priority) => (
                    <SelectItem key={priority} value={priority}>
                      {TASK_PRIORITY_LABELS[priority]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <TaskPriorityBadge priority={displayTask.priority} />
            )}
          </div>

          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Assignee</p>
            {canManage ? (
              <Select
                value={displayTask.assignedTo?.id ?? UNASSIGNED_VALUE}
                onValueChange={handleAssigneeChange}
                disabled={isUpdating}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={UNASSIGNED_VALUE}>Unassigned</SelectItem>
                  {members.map((member) => (
                    <SelectItem key={member.userId} value={member.userId}>
                      {member.firstName} {member.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <p className="text-sm">{formatAssigneeName(displayTask.assignedTo)}</p>
            )}
          </div>

          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Due date</p>
            <p className="text-sm">
              {displayTask.dueDate ? formatDate(displayTask.dueDate) : '—'}
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Created</p>
            <p className="text-sm">{formatDate(displayTask.createdAt)}</p>
          </div>

          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Last updated</p>
            <p className="text-sm">{formatDate(displayTask.updatedAt)}</p>
          </div>
        </div>

        <Separator />

        <TaskComments projectId={projectId} taskId={displayTask.id} />
      </DialogContent>
    </Dialog>
  );
}
