import { fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { jsonResponse, renderWithProviders } from '../../test/render';
import { DebitForm } from './DebitForm';

const WALLET_ID = '6f1c1b55-8f53-4d3c-9b39-6c43f5d2b0a1';

const transaction = {
  id: 'tx-1',
  walletId: WALLET_ID,
  type: 'DEBIT',
  amount: '2500.00',
  balanceAfter: '7500.00',
  currency: 'NGN',
  merchant: 'Jumia',
  cardLast4: '4242',
  createdAt: '2026-12-11T12:00:00Z',
};

async function fillValidDebit(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Amount (₦)'), '2,500');
  await user.type(screen.getByLabelText('Merchant'), 'Jumia');
  await user.type(screen.getByLabelText('Card last 4 digits'), '4242');
}

function idempotencyKeyOf(call: unknown[]): string {
  const init = call[1] as RequestInit;
  return (init.headers as Record<string, string>)['Idempotency-Key']!;
}

describe('DebitForm', () => {
  it('validates fields before sending anything', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');
    const user = userEvent.setup();
    renderWithProviders(<DebitForm walletId={WALLET_ID} />);

    await user.type(screen.getByLabelText('Amount (₦)'), '10.005');
    await user.type(screen.getByLabelText('Card last 4 digits'), '12a');
    await user.click(screen.getByRole('button', { name: 'Pay merchant' }));

    expect(screen.getByText('Enter a number with at most 2 decimal places')).toBeInTheDocument();
    expect(screen.getByText('Enter the merchant')).toBeInTheDocument();
    expect(screen.getByText('Enter exactly 4 digits')).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('sends the amount as an exact string with an Idempotency-Key, once, even on a double submit', async () => {
    let resolve: (response: Response) => void = () => {};
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockReturnValueOnce(new Promise((r) => (resolve = r)))
      .mockResolvedValue(jsonResponse(200, []));
    const user = userEvent.setup();
    renderWithProviders(<DebitForm walletId={WALLET_ID} />);
    await fillValidDebit(user);

    const button = screen.getByRole('button', { name: 'Pay merchant' });
    // Two submits in the same tick (e.g. Enter and a click), before React can disable the button.
    fireEvent.submit(button.closest('form')!);
    fireEvent.submit(button.closest('form')!);
    await waitFor(() => expect(button).toBeDisabled());
    resolve(jsonResponse(201, transaction, { 'Idempotent-Replayed': 'false' }));

    expect(await screen.findByText(/Balance after/)).toHaveTextContent('Paid ₦2,500.00. Balance after: ₦7,500.00.');
    const debitCalls = fetchMock.mock.calls.filter(([url]) => String(url).endsWith('/debit'));
    expect(debitCalls).toHaveLength(1);
    const [url, init] = debitCalls[0]!;
    expect(url).toBe(`/api/v1/wallets/${WALLET_ID}/debit`);
    expect(JSON.parse(init!.body as string)).toEqual({ amount: '2500.00', merchant: 'Jumia', cardLast4: '4242' });
    expect(idempotencyKeyOf(debitCalls[0]!)).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('retries with the same Idempotency-Key after a network failure, so the debit cannot happen twice', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce(jsonResponse(201, transaction, { 'Idempotent-Replayed': 'true' }))
      .mockResolvedValue(jsonResponse(200, []));
    const user = userEvent.setup();
    renderWithProviders(<DebitForm walletId={WALLET_ID} />);
    await fillValidDebit(user);

    await user.click(screen.getByRole('button', { name: 'Pay merchant' }));
    expect(await screen.findByText(/submitting the same details again is safe/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Pay merchant' }));

    expect(await screen.findByText('Already processed')).toBeInTheDocument();
    const debitCalls = fetchMock.mock.calls.filter(([url]) => String(url).endsWith('/debit'));
    expect(debitCalls).toHaveLength(2);
    expect(idempotencyKeyOf(debitCalls[1]!)).toBe(idempotencyKeyOf(debitCalls[0]!));
  });

  it('uses a new Idempotency-Key for a new payment after a definitive rejection', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        jsonResponse(422, { status: 422, code: 'INSUFFICIENT_FUNDS', detail: 'Insufficient funds: balance is 10.00' }),
      )
      .mockResolvedValueOnce(jsonResponse(201, transaction))
      .mockResolvedValue(jsonResponse(200, []));
    const user = userEvent.setup();
    renderWithProviders(<DebitForm walletId={WALLET_ID} />);
    await fillValidDebit(user);

    await user.click(screen.getByRole('button', { name: 'Pay merchant' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Insufficient funds');
    await user.click(screen.getByRole('button', { name: 'Pay merchant' }));

    await waitFor(() => expect(screen.getByText('Done')).toBeInTheDocument());
    const debitCalls = fetchMock.mock.calls.filter(([url]) => String(url).endsWith('/debit'));
    expect(idempotencyKeyOf(debitCalls[1]!)).not.toBe(idempotencyKeyOf(debitCalls[0]!));
  });
});
