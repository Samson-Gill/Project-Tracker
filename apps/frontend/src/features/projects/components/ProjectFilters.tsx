'use client';

import { Search, X } from 'lucide-react';
import { ProjectStatus } from '@project-tracker/shared';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { PROJECT_STATUS_LABELS } from '../constants';

interface ProjectFiltersProps {
  search: string;
  status: ProjectStatus | 'ALL';
  sortBy: 'name' | 'status' | 'createdAt' | 'updatedAt' | 'startDate' | 'endDate';
  sortOrder: 'asc' | 'desc';
  onSearchChange: (value: string) => void;
  onStatusChange: (value: ProjectStatus | 'ALL') => void;
  onSortByChange: (value: 'name' | 'status' | 'createdAt' | 'updatedAt' | 'startDate' | 'endDate') => void;
  onSortOrderChange: (value: 'asc' | 'desc') => void;
  onClear: () => void;
}

export function ProjectFilters({
  search,
  status,
  sortBy,
  sortOrder,
  onSearchChange,
  onStatusChange,
  onSortByChange,
  onSortOrderChange,
  onClear,
}: ProjectFiltersProps) {
  const hasFilters = search.length > 0 || status !== 'ALL';

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
      <div className="relative flex-1 sm:min-w-[240px] sm:max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          variant="search"
          placeholder="Search projects..."
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          className="pl-9"
        />
      </div>

      <Select value={status} onValueChange={(value) => onStatusChange(value as ProjectStatus | 'ALL')}>
        <SelectTrigger className="w-full sm:w-[160px]">
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">All statuses</SelectItem>
          {Object.values(ProjectStatus).map((item) => (
            <SelectItem key={item} value={item}>
              {PROJECT_STATUS_LABELS[item]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={sortBy} onValueChange={(value) => onSortByChange(value as typeof sortBy)}>
        <SelectTrigger className="w-full sm:w-[160px]">
          <SelectValue placeholder="Sort by" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="createdAt">Created</SelectItem>
          <SelectItem value="updatedAt">Updated</SelectItem>
          <SelectItem value="name">Name</SelectItem>
          <SelectItem value="status">Status</SelectItem>
          <SelectItem value="startDate">Start date</SelectItem>
          <SelectItem value="endDate">End date</SelectItem>
        </SelectContent>
      </Select>

      <Select value={sortOrder} onValueChange={(value) => onSortOrderChange(value as 'asc' | 'desc')}>
        <SelectTrigger className="w-full sm:w-[140px]">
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
  );
}
