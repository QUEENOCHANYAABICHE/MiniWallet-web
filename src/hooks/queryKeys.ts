/** Query keys in one place. Everything under ['wallets'] is invalidated after money moves. */
export const queryKeys = {
  wallets: ['wallets'] as const,
  wallet: (id: string) => ['wallets', id] as const,
  transactions: (id: string, page: number, size: number) => ['wallets', id, 'transactions', page, size] as const,
  reconciliation: (id: string) => ['wallets', id, 'reconciliation'] as const,
};
