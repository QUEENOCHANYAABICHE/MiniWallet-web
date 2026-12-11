import { Alert } from '../../components/Alert';
import { Amount } from '../../components/Amount';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { useReconciliation } from '../../hooks/useWallets';

/** Asks the API to check that this wallet's ledger adds up to its balance. */
export function ReconciliationPanel({ walletId }: { walletId: string }) {
  const check = useReconciliation(walletId);
  const report = check.data;

  return (
    <Card
      title="Reconciliation"
      actions={
        <Button variant="secondary" loading={check.isFetching} onClick={() => check.refetch()}>
          {report ? 'Check again' : 'Run check'}
        </Button>
      }
    >
      {check.error && <Alert tone="error">{check.error.message}</Alert>}
      {!report && !check.error && (
        <p className="muted">Verifies the stored balance against every ledger entry and transfer leg.</p>
      )}
      {report && (
        <>
          <Alert tone={report.balanced ? 'success' : 'error'} title={report.balanced ? 'Balanced' : 'Mismatch found'}>
            {report.balanced
              ? 'The balance matches the transaction history.'
              : 'The balance does not match the transaction history. Investigate before moving more money.'}
          </Alert>
          <dl className="facts">
            <dt>Stored balance</dt>
            <dd><Amount value={report.storedBalance} /></dd>
            <dt>Ledger balance</dt>
            <dd><Amount value={report.ledgerBalance} /></dd>
            <dt>Total credits</dt>
            <dd><Amount value={report.totalCredits} /></dd>
            <dt>Total debits</dt>
            <dd><Amount value={report.totalDebits} /></dd>
            <dt>Transactions</dt>
            <dd>{report.transactionCount}</dd>
            <dt>Running-balance breaks</dt>
            <dd>{report.runningBalanceBreaks}</dd>
            <dt>Unmatched transfer legs</dt>
            <dd>{report.unmatchedTransferLegs}</dd>
          </dl>
        </>
      )}
    </Card>
  );
}
