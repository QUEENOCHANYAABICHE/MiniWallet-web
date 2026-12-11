import { IdempotencyKeyTracker } from './idempotencyKeys';

describe('IdempotencyKeyTracker', () => {
  const payload = { amount: '10.00' };

  it('reuses the key to retry the same payload after an unknown outcome', () => {
    const keys = new IdempotencyKeyTracker();
    const first = keys.keyFor(payload);
    keys.settle(true);
    expect(keys.keyFor({ amount: '10.00' })).toBe(first);
  });

  it('issues a new key after a definitive answer', () => {
    const keys = new IdempotencyKeyTracker();
    const first = keys.keyFor(payload);
    keys.settle(false);
    expect(keys.keyFor(payload)).not.toBe(first);
  });

  it('issues a new key when the payload changes', () => {
    const keys = new IdempotencyKeyTracker();
    const first = keys.keyFor(payload);
    keys.settle(true);
    expect(keys.keyFor({ amount: '11.00' })).not.toBe(first);
  });
});
