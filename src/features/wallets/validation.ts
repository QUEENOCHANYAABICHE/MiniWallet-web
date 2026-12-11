import type { Errors } from '../../hooks/useForm';

export type CreateWalletValues = { username: string; fullName: string };

const USERNAME = /^[A-Za-z0-9_]{3,30}$/;

/** Mirrors the API's rules so most mistakes are caught before a request is sent. */
export function validateCreateWallet(values: CreateWalletValues): Errors<CreateWalletValues> {
  const errors: Errors<CreateWalletValues> = {};
  const username = values.username.trim();
  if (!username) errors.username = 'Enter a username';
  else if (!USERNAME.test(username)) errors.username = '3-30 characters: letters, numbers or underscores';
  const fullName = values.fullName.trim();
  if (!fullName) errors.fullName = 'Enter the full name';
  else if (fullName.length > 100) errors.fullName = 'At most 100 characters';
  return errors;
}
