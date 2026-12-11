import type { ReactNode } from 'react';
import { ApiError } from '../api/client';
import { Alert } from './Alert';
import { Button } from './Button';
import { Spinner } from './Spinner';

type Props = {
  isPending: boolean;
  error: Error | null;
  onRetry: () => void;
  loadingLabel: string;
  children: ReactNode;
};

/** Standard loading and error handling for a query, so every screen behaves the same way. */
export function QueryState({ isPending, error, onRetry, loadingLabel, children }: Props) {
  if (isPending) {
    return (
      <div className="centered">
        <Spinner label={loadingLabel} />
      </div>
    );
  }
  if (error) {
    return (
      <Alert
        tone="error"
        title="Could not load data"
        action={
          <Button variant="secondary" onClick={onRetry}>
            Try again
          </Button>
        }
      >
        {error instanceof ApiError ? error.message : 'Something went wrong.'}
      </Alert>
    );
  }
  return <>{children}</>;
}
