'use client';

import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Breadcrumbs } from './Breadcrumbs';
import { ThemeToggle } from './ThemeToggle';
import { ProfileModal } from '@/features/profile/components/ProfileModal';
import { useProfile } from '@/features/projects/hooks';
import { useBreadcrumbs } from '@/hooks/useBreadcrumbs';

export function Header() {
  const breadcrumbs = useBreadcrumbs();
  const pageTitle = breadcrumbs[breadcrumbs.length - 1]?.label ?? 'Dashboard';
  const { data: profile } = useProfile();

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 md:px-6">
      <div className="flex min-w-0 flex-col gap-0.5 pl-12 md:pl-0">
        <h1 className="truncate text-h1 font-medium md:hidden">{pageTitle}</h1>
        <div className="hidden md:block">
          <Breadcrumbs />
        </div>
      </div>
      <div className="flex items-center gap-1">
        <ThemeToggle />
        <Button variant="ghost" size="icon" aria-label="Notifications">
          <Bell className="h-4 w-4" />
        </Button>
        <ProfileModal profile={profile} />
      </div>
    </header>
  );
}
