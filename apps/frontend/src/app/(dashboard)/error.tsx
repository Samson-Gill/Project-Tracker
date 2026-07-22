'use client';

import { ErrorFallback } from '@/components/shared';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ErrorFallback
      title="Something went wrong"
      message={error.message || 'An unexpected error occurred. Please try again.'}
      reset={reset}
    />
  );
}
