import { type LucideIcon, LayoutDashboard, FolderKanban, Settings, User } from 'lucide-react';

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  disabled?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/projects', label: 'Projects', icon: FolderKanban },
  { href: '/profile', label: 'Profile', icon: User },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export const ROUTE_LABELS: Record<string, string> = {
  '': 'Dashboard',
  projects: 'Projects',
  profile: 'Profile',
  settings: 'Settings',
};
