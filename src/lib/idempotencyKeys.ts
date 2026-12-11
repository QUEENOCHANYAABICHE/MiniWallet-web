import { newUuid } from './uuid';

/**
 * Decides which Idempotency-Key a money-movement form sends.
 *
 * - The same payload resubmitted after an unknown or transient failure (network error, timeout,
 *   5xx, 409) reuses the same key. If the first attempt actually went through, the server replays
 *   it instead of moving the money twice.
 * - After a definitive answer (success or a 4xx rejection) the key is retired: the next
 *   submission is a new intent and gets a new key.
 * - Changing the payload always starts a new key. Reusing a key for a different body is an error
 *   on the server (IDEMPOTENCY_KEY_REUSED).
 */
export class IdempotencyKeyTracker {
  private pending: { key: string; payload: string } | null = null;

  keyFor(payload: unknown): string {
    const serialized = JSON.stringify(payload);
    if (!this.pending || this.pending.payload !== serialized) {
      this.pending = { key: newUuid(), payload: serialized };
    }
    return this.pending.key;
  }

  /** Call once the request has finished. Keeps the key only if a retry may still be needed. */
  settle(retryable: boolean): void {
    if (!retryable) this.pending = null;
  }
}
