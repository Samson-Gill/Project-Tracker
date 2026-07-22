'use client';

import { useState } from 'react';
import { Loader2, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { TaskStatus } from '@project-tracker/shared';
import type { SafeProjectMember, SafeTask } from '@project-tracker/shared/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { formatDate } from '@/utils/formatDate';
import { TASK_STATUS_LABELS } from '../constants';
import { useChangeTaskStatus } from '../hooks';
import { formatAssigneeName } from '../utils/assignee';
import { TaskPriorityBadge } from './TaskPriorityBadge';
import { TaskStatusBadge } from './TaskStatusBadge';

interface TasksTableProps {
  projectId: string;
  tasks: SafeTask[];
  members: SafeProjectMember[];
  canManage: boolean;
  onView: (task: SafeTask) => void;
  onEdit?: (task: SafeTask) => void;
  onDelete?: (task: SafeTask) => void;
}

export function TasksTable({
  projectId,
  tasks,
  canManage,
  onView,
  onEdit,
  onDelete,
}: TasksTableProps) {
  const changeStatus = useChangeTaskStatus();
  const [updatingTaskId, setUpdatingTaskId] = useState<string | null>(null);
  const showActions = Boolean(onEdit || onDelete || canManage);

  const handleStatusChange = async (task: SafeTask, status: TaskStatus) => {
    if (task.status === status) return;

    setUpdatingTaskId(task.id);

    try {
      await changeStatus.mutateAsync({
        projectId,
        taskId: task.id,
        input: { status },
      });
    } catch {
      // Toast is shown by the global mutation handler.
    } finally {
      setUpdatingTaskId(null);
    }
  };

  return (
    <div className="rounded-md border overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Title</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="hidden sm:table-cell">Priority</TableHead>
            <TableHead className="hidden md:table-cell">Assignee</TableHead>
            <TableHead className="hidden lg:table-cell">Due date</TableHead>
            <TableHead className="hidden lg:table-cell text-right">Updated</TableHead>
            {showActions && <TableHead className="w-12" />}
          </TableRow>
        </TableHeader>
        <TableBody>
          {tasks.map((task) => {
            const isUpdatingStatus = updatingTaskId === task.id;

            return (
              <TableRow key={task.id}>
                <TableCell>
                  <button
                    type="button"
                    onClick={() => onView(task)}
                    className="text-left font-medium hover:underline"
                  >
                    {task.title}
                  </button>
                  {task.description && (
                    <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground md:hidden">
                      {task.description}
                    </p>
                  )}
                </TableCell>
                <TableCell>
                  {canManage ? (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button
                          type="button"
                          className="inline-flex items-center gap-2"
                          disabled={isUpdatingStatus}
                        >
                          {isUpdatingStatus ? (
                            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                          ) : (
                            <TaskStatusBadge status={task.status} />
                          )}
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start">
                        {Object.values(TaskStatus).map((status) => (
                          <DropdownMenuItem
                            key={status}
                            onClick={() => handleStatusChange(task, status)}
                            disabled={task.status === status || isUpdatingStatus}
                          >
                            {TASK_STATUS_LABELS[status]}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  ) : (
                    <TaskStatusBadge status={task.status} />
                  )}
                </TableCell>
                <TableCell className="hidden sm:table-cell">
                  <TaskPriorityBadge priority={task.priority} />
                </TableCell>
                <TableCell className="hidden md:table-cell text-muted-foreground">
                  {formatAssigneeName(task.assignedTo)}
                </TableCell>
                <TableCell className="hidden lg:table-cell text-muted-foreground">
                  {task.dueDate ? formatDate(task.dueDate) : '—'}
                </TableCell>
                <TableCell className="hidden lg:table-cell text-right text-muted-foreground">
                  {formatDate(task.updatedAt)}
                </TableCell>
                {showActions && (
                  <TableCell>
                    {canManage && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Open menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => onView(task)}>View details</DropdownMenuItem>
                          {onEdit && (
                            <DropdownMenuItem onClick={() => onEdit(task)}>
                              <Pencil className="h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSub>
                            <DropdownMenuSubTrigger>Change status</DropdownMenuSubTrigger>
                            <DropdownMenuSubContent>
                              {Object.values(TaskStatus).map((status) => (
                                <DropdownMenuItem
                                  key={status}
                                  onClick={() => handleStatusChange(task, status)}
                                  disabled={task.status === status || isUpdatingStatus}
                                >
                                  {TASK_STATUS_LABELS[status]}
                                </DropdownMenuItem>
                              ))}
                            </DropdownMenuSubContent>
                          </DropdownMenuSub>
                          {onDelete && (
                            <>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => onDelete(task)}
                                className="text-destructive focus:text-destructive"
                              >
                                <Trash2 className="h-4 w-4" />
                                Delete
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </TableCell>
                )}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
