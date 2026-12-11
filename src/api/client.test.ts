import { ApiError, request } from './client';
import { jsonResponse } from '../test/render';

describe('request', () => {
  it('turns a Problem Details response into an ApiError with code and field errors', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse(400, {
        status: 400,
        detail: 'One or more fields are invalid',
        code: 'VALIDATION_FAILED',
        errors: [{ field: 'amount', message: 'must be greater than 0' }],
      }),
    );

    const error = await request('/wallets').catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 400,
      code: 'VALIDATION_FAILED',
      fieldErrors: [{ field: 'amount', message: 'must be greater than 0' }],
      retryable: false,
    });
  });

  it('reports a network failure as retryable', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));

    const error = await request('/wallets').catch((e: unknown) => e);

    expect(error).toMatchObject({ status: 0, code: 'NETWORK_ERROR', retryable: true });
  });

  it.each([
    [409, true],
    [503, true],
    [422, false],
    [404, false],
  ])('status %i is retryable: %s', (status, retryable) => {
    expect(new ApiError(status, 'X', 'x').retryable).toBe(retryable);
  });

  it('survives an error response that is not JSON', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('<html>Bad gateway</html>', { status: 502 }));

    const error = await request('/wallets').catch((e: unknown) => e);

    expect(error).toMatchObject({ status: 502, code: 'UNKNOWN', retryable: true });
  });
});
