import { useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { ApiError } from '../../api/client';
import { walletsApi } from '../../api/wallets';
import { Alert } from '../../components/Alert';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { TextField } from '../../components/TextField';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Finds a wallet by username, or by id if a UUID is entered. */
export function WalletLookup() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const lookup = useMutation({
    mutationFn: (value: string) => (UUID.test(value) ? walletsApi.get(value) : walletsApi.getByUsername(value)),
    onSuccess: (wallet) => navigate(`/wallets/${wallet.id}`),
  });

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const value = query.trim();
    if (value && !lookup.isPending) lookup.mutate(value);
  };

  const error = lookup.error instanceof ApiError ? lookup.error : null;

  return (
    <Card title="Find a wallet">
      <form onSubmit={onSubmit} className="inline-form" noValidate>
        <TextField
          label="Username or wallet id"
          value={query}
          onChange={(value) => {
            setQuery(value);
            lookup.reset();
          }}
          autoComplete="off"
        />
        <Button type="submit" variant="secondary" loading={lookup.isPending} disabled={!query.trim()}>
          Find
        </Button>
      </form>
      {error && (
        <Alert tone={error.code === 'WALLET_NOT_FOUND' ? 'info' : 'error'}>
          {error.code === 'WALLET_NOT_FOUND' ? 'No wallet matches that username or id.' : error.message}
        </Alert>
      )}
    </Card>
  );
}
