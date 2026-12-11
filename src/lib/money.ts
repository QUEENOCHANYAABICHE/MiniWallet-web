/**
 * Money helpers. Amounts are handled as decimal strings and kobo BigInts end to end. They are
 * never converted to JavaScript numbers (floats), so no value is ever silently rounded.
 */

export const MAX_TRANSACTION_KOBO = 100_000_000n; // ₦1,000,000.00

const AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/;

export type AmountCheck = { ok: true; amount: string } | { ok: false; error: string };

/**
 * Validates user input as a transaction amount: positive, at most 2 decimal places, at most
 * ₦1,000,000. Accepts thousands separators ("1,500.50"). On success returns the canonical string
 * sent to the API ("1500.50").
 */
export function checkTransactionAmount(input: string): AmountCheck {
  const cleaned = input.trim().replace(/,/g, '');
  if (cleaned === '') return { ok: false, error: 'Enter an amount' };
  if (!AMOUNT_PATTERN.test(cleaned)) {
    return { ok: false, error: 'Enter a number with at most 2 decimal places' };
  }
  const kobo = toKobo(cleaned);
  if (kobo <= 0n) return { ok: false, error: 'Amount must be greater than 0' };
  if (kobo > MAX_TRANSACTION_KOBO) return { ok: false, error: 'Amount must not exceed ₦1,000,000.00' };
  return { ok: true, amount: fromKobo(kobo) };
}

/** "1500.5" → 150050n. The input must already match the amount pattern. */
export function toKobo(amount: string): bigint {
  const [whole = '0', fraction = ''] = amount.split('.');
  return BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0'));
}

/** 150050n → "1500.50". */
export function fromKobo(kobo: bigint): string {
  const negative = kobo < 0n;
  const abs = negative ? -kobo : kobo;
  const whole = abs / 100n;
  const fraction = (abs % 100n).toString().padStart(2, '0');
  return `${negative ? '-' : ''}${whole}.${fraction}`;
}

/** Formats an API amount string ("1234567.80") for display: "₦1,234,567.80". */
export function formatNaira(amount: string): string {
  const negative = amount.startsWith('-');
  const [whole = '0', fraction = '00'] = (negative ? amount.slice(1) : amount).split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${negative ? '-' : ''}₦${grouped}.${fraction.padEnd(2, '0')}`;
}
