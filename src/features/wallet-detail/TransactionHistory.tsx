import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import type { Transaction } from '../../api/types';
import { Amount } from '../../components/Amount';
import { Card } from '../../components/Card';
import { Pagination } from '../../components/Pagination';
import { QueryState } from '../../components/QueryState';
import { Spinner } from '../../components/Spinner';
import { useTransactions, useWallets } from '../../hooks/useWallets';
import { formatDateTime } from '../../lib/dates';

const PAGE_SIZE = 10;

const LABELS: Record<Transaction['type'], string> = {
  FUND: 'Funding',
  DEBIT: 'Card payment',
  TRANSFER_IN: 'Transfer in',
  TRANSFER_OUT: 'Transfer out',
};

export function TransactionHistory({ walletId }: { walletId: string }) {
  const [page, setPage] = useState(0);
  const history = useTransactions(walletId, page, PAGE_SIZE);
  const wallets = useWallets();
  const usernames = new Map((wallets.data ?? []).map((wallet) => [wallet.id, wallet.username]));

  return (
    <Card title="Transactions" actions={history.isFetching && !history.isPending ? <Spinner size="small" /> : null}>
      <QueryState
        isPending={history.isPending}
        error={history.error}
        onRetry={() => history.refetch()}
        loadingLabel="Loading transactions"
      >
        {history.data?.totalItems === 0 ? (
          <p className="muted">No transactions yet.</p>
        ) : (
          <>
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Type</th>
                  <th scope="col">Details</th>
                  <th scope="col" className="numeric">
                    Amount
                  </th>
                  <th scope="col" className="numeric">
                    Balance
                  </th>
                </tr>
              </thead>
              <tbody>
                {history.data?.items.map((tx) => (
                  <tr key={tx.id}>
                    <td>{formatDateTime(tx.createdAt)}</td>
                    <td>{LABELS[tx.type]}</td>
                    <td>
                      <Details tx={tx} usernames={usernames} />
                    </td>
                    <td className="numeric">
                      <Amount value={tx.amount} sign={tx.type === 'FUND' || tx.type === 'TRANSFER_IN' ? '+' : '-'} />
                    </td>
                    <td className="numeric">
                      <Amount value={tx.balanceAfter} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {history.data && (
              <Pagination
                page={history.data.page}
                totalPages={history.data.totalPages}
                hasNext={history.data.hasNext}
                disabled={history.isPlaceholderData}
                onChange={setPage}
              />
            )}
          </>
        )}
      </QueryState>
    </Card>
  );
}

function Details({ tx, usernames }: { tx: Transaction; usernames: Map<string, string> }) {
  const parts: ReactNode[] = [];
  if (tx.merchant) parts.push(`${tx.merchant} · card •••• ${tx.cardLast4}`);
  if (tx.counterpartyWalletId) {
    const username = usernames.get(tx.counterpartyWalletId);
    parts.push(
      <span key="cp">
        {tx.type === 'TRANSFER_IN' ? 'From ' : 'To '}
        <Link to={`/wallets/${tx.counterpartyWalletId}`}>{username ? `@${username}` : 'wallet'}</Link>
      </span>,
    );
  }
  if (tx.description) parts.push(<span key="d" className="muted">{tx.description}</span>);
  return <div className="details">{parts.length ? parts : '—'}</div>;
}
