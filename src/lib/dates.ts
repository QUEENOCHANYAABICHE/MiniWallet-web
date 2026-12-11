const formatter = new Intl.DateTimeFormat('en-NG', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Africa/Lagos',
});

/** Timestamps are shown in Lagos time, the same calendar the daily debit limit uses. */
export function formatDateTime(iso: string): string {
  return formatter.format(new Date(iso));
}
