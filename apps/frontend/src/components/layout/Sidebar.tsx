'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FolderKanban, Menu, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { APP_NAME, NAV_ITEMS } from '@/constants';
import { useAppStore } from '@/store/appStore';
import { useIsMobile } from '@/hooks/useMediaQuery';

export function Sidebar() {
  const pathname = usePathname();
  const isMobile = useIsMobile();
  const { sidebarOpen, setSidebarOpen } = useAppStore();

  const isCollapsed = !isMobile && !sidebarOpen;

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div
        className={cn(
          'flex h-14 items-center border-b border-sidebar-border',
          isCollapsed ? 'justify-center px-2' : 'px-4',
        )}
      >
        <FolderKanban className="h-6 w-6 shrink-0 text-primary" />
        {!isCollapsed && (
          <span className="ml-2 truncate text-h2 font-semibold text-sidebar-foreground">
            {APP_NAME}
          </span>
        )}
      </div>
      <nav className="flex-1 space-y-1 p-3">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.label}
              href={item.disabled ? '#' : item.href}
              title={isCollapsed ? item.label : undefined}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-copy font-medium transition-colors',
                isActive
                  ? 'bg-accent text-primary'
                  : 'text-sidebar-foreground hover:bg-accent hover:text-primary',
                item.disabled && 'pointer-events-none opacity-50',
                isCollapsed && 'justify-center px-2',
              )}
              onClick={() => isMobile && setSidebarOpen(false)}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!isCollapsed && item.label}
            </Link>
          );
        })}
      </nav>
      {!isMobile && (
        <div className="border-t border-sidebar-border p-3">
          <Button
            variant="ghost"
            size={isCollapsed ? 'icon' : 'default'}
            className={cn('w-full', !isCollapsed && 'justify-start')}
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          >
            {sidebarOpen ? (
              <PanelLeftClose className="h-4 w-4" />
            ) : (
              <PanelLeftOpen className="h-4 w-4" />
            )}
            {!isCollapsed && <span className="ml-2">Collapse</span>}
          </Button>
        </div>
      )}
    </div>
  );

  return (
    <>
      <Button
        variant="outline"
        size="icon"
        className="fixed left-4 top-3 z-50 md:hidden"
        onClick={() => setSidebarOpen(!sidebarOpen)}
        aria-label="Toggle sidebar"
      >
        {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
      </Button>

      {isMobile && sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 border-r border-sidebar-border bg-sidebar transition-all duration-200',
          isMobile
            ? cn('w-64', sidebarOpen ? 'translate-x-0' : '-translate-x-full')
            : cn(sidebarOpen ? 'w-64' : 'w-16'),
        )}
      >
        {sidebarContent}
      </aside>
    </>
  );
}
