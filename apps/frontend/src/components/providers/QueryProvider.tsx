'use client';

import { MutationCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from '@/lib/toast';
import { getApiErrorMessage } from '@/utils/getApiErrorMessage';

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        mutationCache: new MutationCache({
          onSuccess: (_data, _variables, _context, mutation) => {
            if (mutation.meta?.successMessage) {
              toast.success(mutation.meta.successMessage);
            }
          },
          onError: (error, _variables, _context, mutation) => {
            if (mutation.meta?.errorMessage) {
              toast.error(getApiErrorMessage(error, mutation.meta.errorMessage));
            }
          },
        }),
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
