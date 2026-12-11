import type { ApiError } from '../api/client';
import { Alert } from './Alert';

const TITLES: Record<string, string> = {
  INSUFFICIENT_FUNDS: 'Insufficient funds',
  DAILY_DEBIT_LIMIT_EXCEEDED: 'Daily debit limit reached',
  SELF_TRANSFER: 'Invalid recipient',
  IDEMPOTENCY_KEY_REUSED: 'Duplicate request',
  WALLET_NOT_FOUND: 'Wallet not found',
  CONFLICT: 'Wallet busy',
};

/** Explains a failed money movement, and whether retrying is safe. */
export function OperationError({ error }: { error: ApiError }) {
  if (error.code === 'VALIDATION_FAILED' && error.fieldErrors.length > 0) {
    return null; // shown next to the fields instead
  }
  return (
    <Alert tone="error" title={TITLES[error.code] ?? 'Request failed'}>
      {error.message}
      {error.retryable && (
        <p className="muted">Nothing will be charged twice: submitting the same details again is safe.</p>
      )}
    </Alert>
  );
}
