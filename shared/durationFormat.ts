/** Formats a nonnegative elapsed duration using at most two nonzero units. */
export function formatDurationHours(hours: number): string {
  if (!Number.isFinite(hours) || hours < 0) {
    throw new RangeError('hours must be a finite, nonnegative number.');
  }
  if (hours === 0) return '0m';

  const totalMinutes = Math.ceil(hours * 60);
  const units: readonly [string, number][] = [
    ['y', 365 * 24 * 60],
    ['mo', 30 * 24 * 60],
    ['d', 24 * 60],
    ['h', 60],
    ['m', 1],
  ];

  let remainder = totalMinutes;
  const parts: string[] = [];
  for (const [label, unitMinutes] of units) {
    const quantity = Math.floor(remainder / unitMinutes);
    if (quantity > 0) {
      parts.push(`${quantity}${label}`);
      remainder -= quantity * unitMinutes;
      if (parts.length === 2) break;
    }
  }
  return parts.join(' ');
}
