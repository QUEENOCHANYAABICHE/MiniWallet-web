import { Link } from 'react-router';
import { Amount } from '../../components/Amount';
import { Card } from '../../components/Card';
import { QueryState } from '../../components/QueryState';
import { useWallets } from '../../hooks/useWallets';

export function WalletList() {
  const wallets = useWallets();
  return (
    <Card title="Wallets">
      <QueryState
        isPending={wallets.isPending}
        error={wallets.error}
        onRetry={() => wallets.refetch()}
        loadingLabel="Loading wallets"
      >
        {wallets.data?.length === 0 ? (
          <p className="muted">No wallets yet. Create the first one.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Username</th>
                <th scope="col">Name</th>
                <th scope="col" className="numeric">
                  Balance
                </th>
              </tr>
            </thead>
            <tbody>
              {wallets.data?.map((wallet) => (
                <tr key={wallet.id}>
                  <td>
                    <Link to={`/wallets/${wallet.id}`}>@{wallet.username}</Link>
                  </td>
                  <td>{wallet.fullName}</td>
                  <td className="numeric">
                    <Amount value={wallet.balance} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </QueryState>
    </Card>
  );
}
