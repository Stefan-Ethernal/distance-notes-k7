const KM_PATTERN = /^\d{1,6}(\.\d{1,2})?$/;

export function isValidKm(value: unknown): value is string {
  return typeof value === 'string' && KM_PATTERN.test(value);
}

/**
 * km × 0.621371, rounded half up to 2 decimals.
 * Uses integers only: floating point would round some exact halves down.
 */
export function kmToMiles(km: string): string {
  const [whole = '0', fraction = ''] = km.split('.');
  const hundredthsKm = BigInt(whole + fraction.padEnd(2, '0'));
  // hundredths × 621371 is hundredths of a mile × 10^6.
  const hundredths = (hundredthsKm * 621_371n + 500_000n) / 1_000_000n;
  return `${hundredths / 100n}.${String(hundredths % 100n).padStart(2, '0')}`;
}
