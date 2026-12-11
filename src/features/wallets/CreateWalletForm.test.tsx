import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { jsonResponse, renderWithProviders } from '../../test/render';
import { CreateWalletForm } from './CreateWalletForm';

describe('CreateWalletForm', () => {
  it('shows a taken username next to the username field', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse(409, { status: 409, code: 'USERNAME_TAKEN', detail: "Username 'ada' is already taken" }),
    );
    const user = userEvent.setup();
    renderWithProviders(<CreateWalletForm />);

    await user.type(screen.getByLabelText('Username'), 'ada');
    await user.type(screen.getByLabelText('Full name'), 'Ada Lovelace');
    await user.click(screen.getByRole('button', { name: 'Create wallet' }));

    expect(await screen.findByText("Username 'ada' is already taken")).toBeInTheDocument();
    expect(screen.getByLabelText('Username')).toHaveAttribute('aria-invalid', 'true');
  });

  it('rejects an invalid username without calling the API', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');
    const user = userEvent.setup();
    renderWithProviders(<CreateWalletForm />);

    await user.type(screen.getByLabelText('Username'), 'a b');
    await user.click(screen.getByRole('button', { name: 'Create wallet' }));

    expect(screen.getByText('3-30 characters: letters, numbers or underscores')).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('opens the new wallet after creating it', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse(201, { id: 'w-1', username: 'ada', fullName: 'Ada', balance: '0.00', currency: 'NGN', createdAt: '' }),
    );
    const user = userEvent.setup();
    renderWithProviders(<CreateWalletForm />);

    await user.type(screen.getByLabelText('Username'), 'ada');
    await user.type(screen.getByLabelText('Full name'), 'Ada Lovelace');
    await user.click(screen.getByRole('button', { name: 'Create wallet' }));

    expect(await screen.findByText('wallet page')).toBeInTheDocument();
  });
});
