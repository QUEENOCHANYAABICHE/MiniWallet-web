import { walletsApi } from '../../api/wallets';
import { Button } from '../../components/Button';
import { SelectField } from '../../components/SelectField';
import { TextField } from '../../components/TextField';
import { useForm } from '../../hooks/useForm';
import { useMoneyMovement } from '../../hooks/useMoneyMovement';
import { useWallets } from '../../hooks/useWallets';
import { OperationFeedback } from './OperationFeedback';
import { canonicalAmount, optionalText, validateTransfer, type TransferValues } from './validation';

const INITIAL: TransferValues = { toWalletId: '', amount: '', description: '' };

export function TransferForm({ walletId }: { walletId: string }) {
  const form = useForm(INITIAL, validateTransfer);
  const transfer = useMoneyMovement(walletId, walletsApi.transfer);
  const wallets = useWallets();

  // A wallet cannot pay itself, so it is not offered as a recipient (the API also refuses it).
  const recipients = (wallets.data ?? [])
    .filter((wallet) => wallet.id !== walletId)
    .map((wallet) => ({ value: wallet.id, label: `@${wallet.username} (${wallet.fullName})` }));

  const onSubmit = form.handleSubmit((values) => {
    transfer.submit(
      {
        toWalletId: values.toWalletId,
        amount: canonicalAmount(values.amount),
        description: optionalText(values.description),
      },
      { onSuccess: () => form.reset(), onError: (error) => form.setServerErrors(error.fieldErrors) },
    );
  });

  return (
    <form onSubmit={onSubmit} noValidate>
      <SelectField
        label="Recipient"
        placeholder={wallets.isPending ? 'Loading wallets…' : 'Choose a wallet'}
        options={recipients}
        value={form.values.toWalletId}
        onChange={(value) => form.setValue('toWalletId', value)}
        onBlur={() => form.touch('toWalletId')}
        error={form.errors.toWalletId ?? (wallets.error ? 'Could not load wallets' : undefined)}
        disabled={wallets.isPending}
      />
      <TextField
        label="Amount (₦)"
        inputMode="decimal"
        placeholder="0.00"
        value={form.values.amount}
        onChange={(value) => form.setValue('amount', value)}
        onBlur={() => form.touch('amount')}
        error={form.errors.amount}
      />
      <TextField
        label="Description (optional)"
        value={form.values.description}
        onChange={(value) => form.setValue('description', value)}
        error={form.errors.description}
        maxLength={255}
      />
      <OperationFeedback successVerb="Sent" result={transfer.result} error={transfer.error} />
      <Button type="submit" loading={transfer.isPending}>
        Send money
      </Button>
    </form>
  );
}
