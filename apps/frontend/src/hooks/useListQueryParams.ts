'use client';

import { useCallback, useMemo } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type { z } from 'zod';
import { parseSearchParams, serializeQueryParams } from '@/utils/queryParams';

interface UseListQueryParamsOptions<T extends Record<string, unknown>> {
  schema: z.ZodType<T, z.ZodTypeDef, unknown>;
  defaults: T;
}

export function useListQueryParams<T extends Record<string, unknown>>({
  schema,
  defaults,
}: UseListQueryParamsOptions<T>) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const params = useMemo(() => {
    const raw = parseSearchParams(searchParams);
    const result = schema.safeParse(raw);
    return result.success ? result.data : schema.parse({});
  }, [schema, searchParams]);

  const setParams = useCallback(
    (updates: Partial<T>, options?: { resetPage?: boolean }) => {
      const next = { ...params, ...updates } as T;

      if (options?.resetPage && 'page' in defaults) {
        (next as Record<string, unknown>).page = defaults.page;
      }

      const query = serializeQueryParams(
        next as Record<string, string | number | boolean | undefined | null>,
        defaults as Record<string, string | number | boolean | undefined | null>,
      );

      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [defaults, params, pathname, router],
  );

  const clearParams = useCallback(
    (keys: (keyof T)[]) => {
      const next = { ...params } as T;

      for (const key of keys) {
        next[key] = defaults[key];
      }

      if ('page' in defaults) {
        (next as Record<string, unknown>).page = defaults.page;
      }

      const query = serializeQueryParams(
        next as Record<string, string | number | boolean | undefined | null>,
        defaults as Record<string, string | number | boolean | undefined | null>,
      );

      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [defaults, params, pathname, router],
  );

  return {
    params,
    setParams,
    clearParams,
  };
}
