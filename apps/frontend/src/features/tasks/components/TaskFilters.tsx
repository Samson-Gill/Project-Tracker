'use client';

import { Search, X } from 'lucide-react';
import { TaskPriority, TaskStatus } from '@project-tracker/shared';
import type { SafeProjectMember } from '@project-tracker/shared/types';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { TASK_PRIORITY_LABELS, TASK_STATUS_LABELS } from '../constants';

interface TaskFiltersProps {
  search: string;
  status: TaskStatus | 'ALL';
  priority: TaskPriority | 'ALL';
  assignedToId: string | 'ALL' | 'UNASSIGNED';
  overdue: boolean;
  sortBy: 'title' | 'status' | 'priority' | 'dueDate' | 'createdAt' | 'updatedAt';
  sortOrder: 'asc' | 'desc';
  members: SafeProjectMember[];
  onSearchChange: (value: string) => void;
  onStatusChange: (value: TaskStatus | 'ALL') => void;
  onPriorityChange: (value: TaskPriority | 'ALL') => void;
  onAssignedToChange: (value: string | 'ALL' | 'UNASSIGNED') => void;
  onOverdueChange: (value: boolean) => void;
  onSortByChange: (value: TaskFiltersProps['sortBy']) => void;
  onSortOrderChange: (value: 'asc' | 'desc') => void;
  onClear: () => void;
}

export function TaskFilters({
  search,
  status,
  priority,
  assignedToId,
  overdue,
  sortBy,
  sortOrder,
  members,
  onSearchChange,
  onStatusChange,
  onPriorityChange,
  onAssignedToChange,
  onOverdueChange,
  onSortByChange,
  onSortOrderChange,
  onClear,
}: TaskFiltersProps) {
  const hasFilters =
    search.length > 0 ||
    status !== 'ALL' ||
    priority !== 'ALL' ||
    assignedToId !== 'ALL' ||
    overdue;

  const filterTriggerClassName = 'w-auto shrink-0 [&>span]:line-clamp-none';

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative shrink-0 sm:min-w-[200px] sm:max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          variant="search"
          placeholder="Search tasks..."
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          className="pl-9"
        />
      </div>

      <div className="flex min-w-0 flex-1 items-center gap-3 overflow-x-auto pb-1">
        <Select value={status} onValueChange={(value) => onStatusChange(value as TaskStatus | 'ALL')}>
          <SelectTrigger className={filterTriggerClassName}>
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All statuses</SelectItem>
            {Object.values(TaskStatus).map((item) => (
              <SelectItem key={item} value={item}>
                {TASK_STATUS_LABELS[item]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={priority}
          onValueChange={(value) => onPriorityChange(value as TaskPriority | 'ALL')}
        >
          <SelectTrigger className={filterTriggerClassName}>
            <SelectValue placeholder="Priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All priorities</SelectItem>
            {Object.values(TaskPriority).map((item) => (
              <SelectItem key={item} value={item}>
                {TASK_PRIORITY_LABELS[item]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={assignedToId}
          onValueChange={(value) => onAssignedToChange(value as string | 'ALL' | 'UNASSIGNED')}
        >
          <SelectTrigger className={filterTriggerClassName}>
            <SelectValue placeholder="Assignee" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All assignees</SelectItem>
            <SelectItem value="UNASSIGNED">Unassigned</SelectItem>
            {members.map((member) => (
              <SelectItem key={member.userId} value={member.userId}>
                {member.firstName} {member.lastName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={overdue ? 'true' : 'false'}
          onValueChange={(value) => onOverdueChange(value === 'true')}
        >
          <SelectTrigger className={filterTriggerClassName}>
            <SelectValue placeholder="Due date" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="false">All due dates</SelectItem>
            <SelectItem value="true">Overdue only</SelectItem>
          </SelectContent>
        </Select>

        <Select value={sortBy} onValueChange={(value) => onSortByChange(value as typeof sortBy)}>
          <SelectTrigger className={filterTriggerClassName}>
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="createdAt">Created</SelectItem>
            <SelectItem value="updatedAt">Updated</SelectItem>
            <SelectItem value="title">Title</SelectItem>
            <SelectItem value="status">Status</SelectItem>
            <SelectItem value="priority">Priority</SelectItem>
            <SelectItem value="dueDate">Due date</SelectItem>
          </SelectContent>
        </Select>

        <Select value={sortOrder} onValueChange={(value) => onSortOrderChange(value as 'asc' | 'desc')}>
          <SelectTrigger className={filterTriggerClassName}>
            <SelectValue placeholder="Order" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="desc">Newest first</SelectItem>
            <SelectItem value="asc">Oldest first</SelectItem>
          </SelectContent>
        </Select>

        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={onClear} className="shrink-0">
            <X className="h-4 w-4" />
            Clear
          </Button>
        )}
      </div>
    </div>
  );
}
