import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { walletsApi } from '../api/wallets';
import type { CreateWalletInput } from '../api/types';
import { queryKeys } from './queryKeys';

export function useWallets() {
  return useQuery({ queryKey: queryKeys.wallets, queryFn: ({ signal }) => walletsApi.list(signal) });
}

export function useWallet(id: string) {
  return useQuery({ queryKey: queryKeys.wallet(id), queryFn: ({ signal }) => walletsApi.get(id, signal) });
}

export function useTransactions(id: string, page: number, size: number) {
  return useQuery({
    queryKey: queryKeys.transactions(id, page, size),
    queryFn: ({ signal }) => walletsApi.transactions(id, page, size, signal),
    placeholderData: keepPreviousData, // keep the current page visible while the next one loads
  });
}

/** Reconciliation runs only when the user asks for it. */
export function useReconciliation(id: string) {
  return useQuery({
    queryKey: queryKeys.reconciliation(id),
    queryFn: ({ signal }) => walletsApi.reconciliation(id, signal),
    enabled: false,
  });
}

export function useCreateWallet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateWalletInput) => walletsApi.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.wallets }),
  });
}
