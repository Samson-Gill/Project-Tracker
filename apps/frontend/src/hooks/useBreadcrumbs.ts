'use client';

import { usePathname } from 'next/navigation';
import { useMemo } from 'react';
import { ROUTE_LABELS } from '@/constants/navigation';
import { useBreadcrumbStore } from '@/store/breadcrumbStore';

export interface BreadcrumbItem {
  label: string;
  href: string;
  isCurrent: boolean;
}

export function useBreadcrumbs(): BreadcrumbItem[] {
  const pathname = usePathname();
  const overrides = useBreadcrumbStore((state) => state.overrides);

  return useMemo(() => {
    const segments = pathname.split('/').filter(Boolean);

    if (segments.length === 0) {
      return [{ label: 'Dashboard', href: '/', isCurrent: true }];
    }

    return segments.map((segment, index) => {
      const href = `/${segments.slice(0, index + 1).join('/')}`;
      const label =
        overrides[segment] ??
        ROUTE_LABELS[segment] ??
        segment.charAt(0).toUpperCase() + segment.slice(1);

      return {
        label,
        href,
        isCurrent: index === segments.length - 1,
      };
    });
  }, [pathname, overrides]);
}
