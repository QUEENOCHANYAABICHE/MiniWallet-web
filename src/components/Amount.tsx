import { formatNaira } from '../lib/money';

/** Displays an API money string. Never converts it to a number. */
export function Amount({ value, sign }: { value: string; sign?: '+' | '-' }) {
  return (
    <span className={['amount', sign === '+' && 'amount-credit', sign === '-' && 'amount-debit'].filter(Boolean).join(' ')}>
      {sign}
      {formatNaira(value)}
    </span>
  );
}
