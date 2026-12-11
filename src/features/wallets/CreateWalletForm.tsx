import { useNavigate } from 'react-router';
import { ApiError } from '../../api/client';
import { Alert } from '../../components/Alert';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { TextField } from '../../components/TextField';
import { useForm } from '../../hooks/useForm';
import { useCreateWallet } from '../../hooks/useWallets';
import { validateCreateWallet, type CreateWalletValues } from './validation';

const INITIAL: CreateWalletValues = { username: '', fullName: '' };

export function CreateWalletForm() {
  const navigate = useNavigate();
  const createWallet = useCreateWallet();
  const form = useForm(INITIAL, validateCreateWallet);

  const onSubmit = form.handleSubmit((values) => {
    if (createWallet.isPending) return;
    createWallet.mutate(
      { username: values.username.trim(), fullName: values.fullName.trim() },
      {
        onSuccess: (wallet) => navigate(`/wallets/${wallet.id}`),
        onError: (error) => {
          if (!(error instanceof ApiError)) return;
          if (error.code === 'USERNAME_TAKEN') form.setServerErrors([{ field: 'username', message: error.message }]);
          else form.setServerErrors(error.fieldErrors);
        },
      },
    );
  });

  const error = createWallet.error instanceof ApiError ? createWallet.error : null;
  const showGeneralError = error && error.code !== 'USERNAME_TAKEN' && error.fieldErrors.length === 0;

  return (
    <Card title="Create a wallet">
      <form onSubmit={onSubmit} noValidate>
        <TextField
          label="Username"
          value={form.values.username}
          onChange={(value) => form.setValue('username', value)}
          onBlur={() => form.touch('username')}
          error={form.errors.username}
          hint="Unique, not case-sensitive"
          autoComplete="off"
          maxLength={30}
        />
        <TextField
          label="Full name"
          value={form.values.fullName}
          onChange={(value) => form.setValue('fullName', value)}
          onBlur={() => form.touch('fullName')}
          error={form.errors.fullName}
          autoComplete="name"
          maxLength={100}
        />
        {showGeneralError && <Alert tone="error">{error.message}</Alert>}
        <Button type="submit" loading={createWallet.isPending}>
          Create wallet
        </Button>
      </form>
    </Card>
  );
}
