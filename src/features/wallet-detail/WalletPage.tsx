import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { ApiError } from '../../api/client';
import { Alert } from '../../components/Alert';
import { Amount } from '../../components/Amount';
import { Card } from '../../components/Card';
import { QueryState } from '../../components/QueryState';
import { useWallet } from '../../hooks/useWallets';
import { DebitForm } from './DebitForm';
import { FundForm } from './FundForm';
import { ReconciliationPanel } from './ReconciliationPanel';
import { TransactionHistory } from './TransactionHistory';
import { TransferForm } from './TransferForm';

const TABS = [
  { id: 'fund', label: 'Fund' },
  { id: 'debit', label: 'Pay merchant' },
  { id: 'transfer', label: 'Transfer' },
] as const;

type Tab = (typeof TABS)[number]['id'];

export function WalletPage() {
  const { walletId = '' } = useParams();
  const wallet = useWallet(walletId);
  const [tab, setTab] = useState<Tab>('fund');

  if (wallet.error instanceof ApiError && wallet.error.status === 404) {
    return (
      <Alert tone="info" title="Wallet not found" action={<Link to="/">Back to wallets</Link>}>
        There is no wallet with this id.
      </Alert>
    );
  }

  return (
    <QueryState isPending={wallet.isPending} error={wallet.error} onRetry={() => wallet.refetch()} loadingLabel="Loading wallet">
      {wallet.data && (
        <div className="stack">
          <Link to="/" className="back-link">
            ← All wallets
          </Link>
          <section className="balance-card" aria-label="Wallet summary">
            <div>
              <p className="muted">
                @{wallet.data.username} · {wallet.data.fullName}
              </p>
              <p className="balance">
                <Amount value={wallet.data.balance} />
              </p>
            </div>
            <code className="wallet-id" title="Wallet id">
              {wallet.data.id}
            </code>
          </section>
          <div className="grid">
            <div className="stack">
              <Card>
                <div role="tablist" aria-label="Wallet operations" className="tabs">
                  {TABS.map((t) => (
                    <button
                      key={t.id}
                      role="tab"
                      type="button"
                      id={`tab-${t.id}`}
                      aria-selected={tab === t.id}
                      aria-controls={`panel-${t.id}`}
                      className={tab === t.id ? 'tab active' : 'tab'}
                      onClick={() => setTab(t.id)}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
                  {/* Keyed by wallet so form state never leaks between wallets. */}
                  {tab === 'fund' && <FundForm key={walletId} walletId={walletId} />}
                  {tab === 'debit' && <DebitForm key={walletId} walletId={walletId} />}
                  {tab === 'transfer' && <TransferForm key={walletId} walletId={walletId} />}
                </div>
              </Card>
              <ReconciliationPanel walletId={walletId} />
            </div>
            <TransactionHistory key={walletId} walletId={walletId} />
          </div>
        </div>
      )}
    </QueryState>
  );
}
