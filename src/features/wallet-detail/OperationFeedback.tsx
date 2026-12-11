import type { ApiError } from '../../api/client';
import type { OperationResult } from '../../api/types';
import { Alert } from '../../components/Alert';
import { Amount } from '../../components/Amount';
import { OperationError } from '../../components/OperationError';

type Props = { successVerb: string; result: OperationResult | null; error: ApiError | null };

/** The outcome of the last submission of a money-movement form. */
export function OperationFeedback({ successVerb, result, error }: Props) {
  if (error) return <OperationError error={error} />;
  if (!result) return null;
  return (
    <Alert tone="success" title={result.replayed ? 'Already processed' : 'Done'}>
      {successVerb} <Amount value={result.transaction.amount} />. Balance after:{' '}
      <Amount value={result.transaction.balanceAfter} />.
      {result.replayed && <p className="muted">This request had already been completed, so nothing was charged again.</p>}
    </Alert>
  );
}
