import { checkTransactionAmount, formatNaira, fromKobo, toKobo } from './money';

describe('checkTransactionAmount', () => {
  it.each([
    ['100', '100.00'],
    ['0.01', '0.01'],
    ['1,500.5', '1500.50'],
    [' 42.10 ', '42.10'],
    ['1000000', '1000000.00'],
  ])('accepts %j as %j', (input, expected) => {
    expect(checkTransactionAmount(input)).toEqual({ ok: true, amount: expected });
  });

  it.each([
    ['', 'Enter an amount'],
    ['abc', 'at most 2 decimal places'],
    ['10.005', 'at most 2 decimal places'],
    ['-5', 'at most 2 decimal places'],
    ['1e3', 'at most 2 decimal places'],
    ['0', 'greater than 0'],
    ['0.00', 'greater than 0'],
    ['1000000.01', 'must not exceed'],
  ])('rejects %j', (input, message) => {
    const result = checkTransactionAmount(input);
    expect(result.ok).toBe(false);
    expect(!result.ok && result.error).toContain(message);
  });

  it('handles amounts beyond float precision exactly', () => {
    // 0.1 + 0.2 style drift cannot happen: arithmetic is on BigInt kobo.
    expect(fromKobo(toKobo('0.10') + toKobo('0.20'))).toBe('0.30');
    expect(fromKobo(toKobo('9007199254740993.99'))).toBe('9007199254740993.99');
  });
});

describe('formatNaira', () => {
  it.each([
    ['0.00', '₦0.00'],
    ['1500.50', '₦1,500.50'],
    ['1000000.00', '₦1,000,000.00'],
    ['-25.00', '-₦25.00'],
  ])('formats %j as %j', (input, expected) => {
    expect(formatNaira(input)).toBe(expected);
  });
});
