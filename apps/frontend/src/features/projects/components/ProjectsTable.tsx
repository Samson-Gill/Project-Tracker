'use client';

import Link from 'next/link';
import { MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import type { SafeProject } from '@project-tracker/shared/types';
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
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ROUTES } from '@/constants/routes';
import { formatDate } from '@/utils/formatDate';
import { ProjectStatusBadge } from './ProjectStatusBadge';
import { ProjectProgressBar } from './ProjectProgressBar';

interface ProjectsTableProps {
  projects: SafeProject[];
  canManage?: (project: SafeProject) => boolean;
  onEdit?: (project: SafeProject) => void;
  onDelete?: (project: SafeProject) => void;
}

export function ProjectsTable({
  projects,
  canManage,
  onEdit,
  onDelete,
}: ProjectsTableProps) {
  const showActions = Boolean(onEdit || onDelete);

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead className="hidden md:table-cell">Description</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="hidden sm:table-cell">Progress</TableHead>
            <TableHead className="hidden sm:table-cell text-right">Tasks</TableHead>
            <TableHead className="hidden lg:table-cell text-right">Members</TableHead>
            <TableHead className="hidden lg:table-cell text-right">Updated</TableHead>
            {showActions && <TableHead className="w-12" />}
          </TableRow>
        </TableHeader>
        <TableBody>
          {projects.map((project) => (
            <TableRow key={project.id}>
              <TableCell>
                <Link
                  href={ROUTES.project(project.id)}
                  className="flex items-center gap-2 font-medium hover:underline"
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: project.color ?? '#64748b' }}
                  />
                  {project.name}
                </Link>
              </TableCell>
              <TableCell className="hidden max-w-xs truncate md:table-cell text-muted-foreground">
                {project.description || '—'}
              </TableCell>
              <TableCell>
                <ProjectStatusBadge status={project.status} />
              </TableCell>
              <TableCell className="hidden sm:table-cell min-w-[140px]">
                <ProjectProgressBar value={project.progress} />
              </TableCell>
              <TableCell className="hidden sm:table-cell text-right">{project.taskCount}</TableCell>
              <TableCell className="hidden lg:table-cell text-right">{project.memberCount}</TableCell>
              <TableCell className="hidden lg:table-cell text-right text-muted-foreground">
                {formatDate(project.updatedAt)}
              </TableCell>
              {showActions && (
                <TableCell>
                  {canManage?.(project) && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Open menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {onEdit && (
                          <DropdownMenuItem onClick={() => onEdit(project)}>
                            <Pencil className="h-4 w-4" />
                            Edit
                          </DropdownMenuItem>
                        )}
                        {onDelete && (
                          <DropdownMenuItem
                            onClick={() => onDelete(project)}
                            className="text-destructive focus:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
