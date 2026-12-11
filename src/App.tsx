import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Link, Route, Routes } from 'react-router';
import { ApiError } from './api/client';
import { WalletPage } from './features/wallet-detail/WalletPage';
import { WalletsPage } from './features/wallets/WalletsPage';

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 10_000,
        // Retry reads only when the failure is transient; a 404 or 400 will not change.
        retry: (failureCount, error) => failureCount < 2 && error instanceof ApiError && error.retryable,
      },
      // Money movements are never retried automatically: the user sees the outcome and decides.
      mutations: { retry: false },
    },
  });
}

const queryClient = createQueryClient();

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <header className="app-header">
          <Link to="/" className="brand">
            Mini Wallet
          </Link>
        </header>
        <main className="container">
          <Routes>
            <Route path="/" element={<WalletsPage />} />
            <Route path="/wallets/:walletId" element={<WalletPage />} />
            <Route path="*" element={<p>Page not found. <Link to="/">Go to wallets</Link></p>} />
          </Routes>
        </main>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
