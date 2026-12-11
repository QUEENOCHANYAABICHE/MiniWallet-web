import { walletsApi } from '../../api/wallets';
import { Button } from '../../components/Button';
import { TextField } from '../../components/TextField';
import { useForm } from '../../hooks/useForm';
import { useMoneyMovement } from '../../hooks/useMoneyMovement';
import { OperationFeedback } from './OperationFeedback';
import { canonicalAmount, optionalText, validateDebit, type DebitValues } from './validation';

const INITIAL: DebitValues = { amount: '', merchant: '', cardLast4: '', description: '' };

export function DebitForm({ walletId }: { walletId: string }) {
  const form = useForm(INITIAL, validateDebit);
  const debit = useMoneyMovement(walletId, walletsApi.debit);

  const onSubmit = form.handleSubmit((values) => {
    debit.submit(
      {
        amount: canonicalAmount(values.amount),
        merchant: values.merchant.trim(),
        cardLast4: values.cardLast4,
        description: optionalText(values.description),
      },
      { onSuccess: () => form.reset(), onError: (error) => form.setServerErrors(error.fieldErrors) },
    );
  });

  return (
    <form onSubmit={onSubmit} noValidate>
      <TextField
        label="Amount (₦)"
        inputMode="decimal"
        placeholder="0.00"
        value={form.values.amount}
        onChange={(value) => form.setValue('amount', value)}
        onBlur={() => form.touch('amount')}
        error={form.errors.amount}
        hint="Card debits are limited to ₦200,000.00 per day (Lagos time)"
      />
      <TextField
        label="Merchant"
        value={form.values.merchant}
        onChange={(value) => form.setValue('merchant', value)}
        onBlur={() => form.touch('merchant')}
        error={form.errors.merchant}
        maxLength={100}
      />
      <TextField
        label="Card last 4 digits"
        inputMode="numeric"
        placeholder="1234"
        value={form.values.cardLast4}
        onChange={(value) => form.setValue('cardLast4', value)}
        onBlur={() => form.touch('cardLast4')}
        error={form.errors.cardLast4}
        maxLength={4}
        autoComplete="off"
      />
      <TextField
        label="Description (optional)"
        value={form.values.description}
        onChange={(value) => form.setValue('description', value)}
        error={form.errors.description}
        maxLength={255}
      />
      <OperationFeedback successVerb="Paid" result={debit.result} error={debit.error} />
      <Button type="submit" loading={debit.isPending}>
        Pay merchant
      </Button>
    </form>
  );
}
