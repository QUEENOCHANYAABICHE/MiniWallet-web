import { walletsApi } from '../../api/wallets';
import { Button } from '../../components/Button';
import { TextField } from '../../components/TextField';
import { useForm } from '../../hooks/useForm';
import { useMoneyMovement } from '../../hooks/useMoneyMovement';
import { OperationFeedback } from './OperationFeedback';
import { canonicalAmount, optionalText, validateFund, type FundValues } from './validation';

const INITIAL: FundValues = { amount: '', description: '' };

export function FundForm({ walletId }: { walletId: string }) {
  const form = useForm(INITIAL, validateFund);
  const fund = useMoneyMovement(walletId, walletsApi.fund);

  const onSubmit = form.handleSubmit((values) => {
    fund.submit(
      { amount: canonicalAmount(values.amount), description: optionalText(values.description) },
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
        hint="Up to ₦1,000,000.00 per transaction"
      />
      <TextField
        label="Description (optional)"
        value={form.values.description}
        onChange={(value) => form.setValue('description', value)}
        error={form.errors.description}
        maxLength={255}
      />
      <OperationFeedback successVerb="Added" result={fund.result} error={fund.error} />
      <Button type="submit" loading={fund.isPending}>
        Fund wallet
      </Button>
    </form>
  );
}
