/** API contract types. Money is always a decimal string with 2 places, e.g. "1500.00". */

export type Wallet = {
  id: string;
  username: string;
  fullName: string;
  balance: string;
  currency: 'NGN';
  createdAt: string;
};

export type TransactionType = 'FUND' | 'DEBIT' | 'TRANSFER_IN' | 'TRANSFER_OUT';

export type Transaction = {
  id: string;
  walletId: string;
  type: TransactionType;
  amount: string;
  balanceAfter: string;
  currency: 'NGN';
  description?: string;
  merchant?: string;
  cardLast4?: string;
  counterpartyWalletId?: string;
  transferId?: string;
  idempotencyKey?: string;
  createdAt: string;
};

export type Page<T> = {
  items: T[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
  hasNext: boolean;
};

export type Reconciliation = {
  walletId: string;
  balanced: boolean;
  storedBalance: string;
  ledgerBalance: string;
  latestBalanceAfter: string;
  totalCredits: string;
  totalDebits: string;
  transactionCount: number;
  runningBalanceBreaks: number;
  unmatchedTransferLegs: number;
};

export type CreateWalletInput = { username: string; fullName: string };
export type FundInput = { amount: string; description?: string };
export type DebitInput = { amount: string; merchant: string; cardLast4: string; description?: string };
export type TransferInput = { toWalletId: string; amount: string; description?: string };

/** Result of a money movement, with whether the server replayed an earlier identical request. */
export type OperationResult = { transaction: Transaction; replayed: boolean };
