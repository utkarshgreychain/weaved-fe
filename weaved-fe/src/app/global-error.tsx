'use client';

import { ErrorState } from '@/components/shared/ErrorState';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body>
        <ErrorState
          message={error.message || 'A critical error occurred'}
          onRetry={reset}
        />
      </body>
    </html>
  );
}
