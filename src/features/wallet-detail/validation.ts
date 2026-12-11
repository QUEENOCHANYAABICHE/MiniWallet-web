import type { Errors } from '../../hooks/useForm';
import { checkTransactionAmount } from '../../lib/money';

export type FundValues = { amount: string; description: string };
export type DebitValues = { amount: string; merchant: string; cardLast4: string; description: string };
export type TransferValues = { toWalletId: string; amount: string; description: string };

const CARD_LAST4 = /^\d{4}$/;

export function validateFund(values: FundValues): Errors<FundValues> {
  return { amount: amountError(values.amount), description: descriptionError(values.description) };
}

export function validateDebit(values: DebitValues): Errors<DebitValues> {
  const merchant = values.merchant.trim();
  return {
    amount: amountError(values.amount),
    merchant: !merchant ? 'Enter the merchant' : merchant.length > 100 ? 'At most 100 characters' : undefined,
    cardLast4: CARD_LAST4.test(values.cardLast4) ? undefined : 'Enter exactly 4 digits',
    description: descriptionError(values.description),
  };
}

export function validateTransfer(values: TransferValues): Errors<TransferValues> {
  return {
    toWalletId: values.toWalletId ? undefined : 'Choose a recipient',
    amount: amountError(values.amount),
    description: descriptionError(values.description),
  };
}

/** The amount as the API expects it ("1500.50"). Call only after validation passed. */
export function canonicalAmount(input: string): string {
  const check = checkTransactionAmount(input);
  if (!check.ok) throw new Error(check.error);
  return check.amount;
}

/** Blank descriptions are omitted rather than sent as empty strings. */
export function optionalText(value: string): string | undefined {
  const trimmed = value.trim();
  return trimmed === '' ? undefined : trimmed;
}

function amountError(amount: string): string | undefined {
  const check = checkTransactionAmount(amount);
  return check.ok ? undefined : check.error;
}

function descriptionError(description: string): string | undefined {
  return description.trim().length > 255 ? 'At most 255 characters' : undefined;
}
