import { useCallback, useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ApiError } from '../api/client';
import type { OperationResult } from '../api/types';
import { IdempotencyKeyTracker } from '../lib/idempotencyKeys';
import { queryKeys } from './queryKeys';

type Send<TInput> = (walletId: string, input: TInput, idempotencyKey: string) => Promise<OperationResult>;

/**
 * Submits a fund, debit or transfer safely:
 * - attaches an Idempotency-Key chosen by {@link IdempotencyKeyTracker} (same key for a retry
 *   of the same payload after an unknown outcome, a new key for a new intent);
 * - ignores a second submission while one is in flight (double clicks, Enter + click). The guard
 *   is a ref, so it holds even before React re-renders the disabled button;
 * - refreshes balances, history and wallet lists afterwards, whatever the outcome.
 */
export function useMoneyMovement<TInput>(walletId: string, send: Send<TInput>) {
  const queryClient = useQueryClient();
  const keys = useRef(new IdempotencyKeyTracker());
  const inFlight = useRef(false);

  const mutation = useMutation({
    mutationFn: ({ input, key }: { input: TInput; key: string }) => send(walletId, input, key),
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.wallets }),
  });
  const { mutate } = mutation;

  const submit = useCallback(
    (
      input: TInput,
      callbacks: { onSuccess?: (result: OperationResult) => void; onError?: (error: ApiError) => void } = {},
    ) => {
      if (inFlight.current) return;
      inFlight.current = true;
      const key = keys.current.keyFor(input);
      mutate(
        { input, key },
        {
          onSuccess: (result) => {
            keys.current.settle(false);
            callbacks.onSuccess?.(result);
          },
          onError: (error) => {
            keys.current.settle(error instanceof ApiError && error.retryable);
            if (error instanceof ApiError) callbacks.onError?.(error);
          },
          onSettled: () => {
            inFlight.current = false;
          },
        },
      );
    },
    [mutate],
  );

  return {
    submit,
    isPending: mutation.isPending,
    error: mutation.error instanceof ApiError ? mutation.error : mutation.error ? toUnexpected(mutation.error) : null,
    result: mutation.data ?? null,
    reset: mutation.reset,
  };
}

function toUnexpected(error: Error): ApiError {
  return new ApiError(0, 'UNEXPECTED', error.message || 'Something went wrong.');
}
