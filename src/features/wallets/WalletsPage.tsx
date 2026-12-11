import { CreateWalletForm } from './CreateWalletForm';
import { WalletList } from './WalletList';
import { WalletLookup } from './WalletLookup';

export function WalletsPage() {
  return (
    <div className="grid">
      <div className="stack">
        <CreateWalletForm />
        <WalletLookup />
      </div>
      <WalletList />
    </div>
  );
}
