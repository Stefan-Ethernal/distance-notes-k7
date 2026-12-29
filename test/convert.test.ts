import { describe, expect, it } from 'vitest';
import { isValidKm, kmToMiles } from '../src/server/convert';

describe('kmToMiles', () => {
  it.each([
    ['0', '0.00'],
    ['0.01', '0.01'],
    ['1', '0.62'],
    ['1.5', '0.93'],
    ['1.50', '0.93'],
    ['12.5', '7.77'],
    ['007', '4.35'],
    ['100', '62.14'],
    ['999999.99', '621370.99'],
    // Exact halves: 3106.855 and 9320.565.
    ['5000', '3106.86'],
    ['15000', '9320.57'],
  ])('%s km is %s miles', (km, miles) => {
    expect(kmToMiles(km)).toBe(miles);
  });
});

describe('isValidKm', () => {
  it.each(['0', '12.5', '999999.99', '007'])('accepts %j', (value) => {
    expect(isValidKm(value)).toBe(true);
  });

  it.each(['', ' 1', '1\n', '-1', '+1', '1.', '.5', '1.234', '1234567', '1,5', '1e3', '١', 12.5, null, undefined, ['1']])(
    'rejects %j',
    (value) => {
      expect(isValidKm(value)).toBe(false);
    },
  );
});
