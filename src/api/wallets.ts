import { request } from './client';
import type {
  CreateWalletInput,
  DebitInput,
  FundInput,
  OperationResult,
  Page,
  Reconciliation,
  Transaction,
  TransferInput,
  Wallet,
} from './types';

const enc = encodeURIComponent;

export const walletsApi = {
  list: async (signal?: AbortSignal) => (await request<Wallet[]>('/wallets', { signal })).data,

  get: async (id: string, signal?: AbortSignal) => (await request<Wallet>(`/wallets/${enc(id)}`, { signal })).data,

  getByUsername: async (username: string, signal?: AbortSignal) =>
    (await request<Wallet>(`/wallets/by-username/${enc(username)}`, { signal })).data,

  create: async (input: CreateWalletInput) =>
    (await request<Wallet>('/wallets', { method: 'POST', body: input })).data,

  transactions: async (id: string, page: number, size: number, signal?: AbortSignal) =>
    (await request<Page<Transaction>>(`/wallets/${enc(id)}/transactions?page=${page}&size=${size}`, { signal }))
      .data,

  reconciliation: async (id: string, signal?: AbortSignal) =>
    (await request<Reconciliation>(`/wallets/${enc(id)}/reconciliation`, { signal })).data,

  fund: (id: string, input: FundInput, idempotencyKey: string) =>
    moveMoney(`/wallets/${enc(id)}/fund`, input, idempotencyKey),

  debit: (id: string, input: DebitInput, idempotencyKey: string) =>
    moveMoney(`/wallets/${enc(id)}/debit`, input, idempotencyKey),

  transfer: (id: string, input: TransferInput, idempotencyKey: string) =>
    moveMoney(`/wallets/${enc(id)}/transfers`, input, idempotencyKey),
};

async function moveMoney(path: string, body: unknown, idempotencyKey: string): Promise<OperationResult> {
  const { data, headers } = await request<Transaction>(path, {
    method: 'POST',
    body,
    headers: { 'Idempotency-Key': idempotencyKey },
  });
  return { transaction: data, replayed: headers.get('Idempotent-Replayed') === 'true' };
}
