import { isPositiveSafeInteger } from './inventory-availability.utils.js';

describe('isPositiveSafeInteger', () => {
  it.each([1, 42, Number.MAX_SAFE_INTEGER])('accepts %s', (value) => {
    expect(isPositiveSafeInteger(value)).toBe(true);
  });

  it.each([
    0,
    -1,
    1.5,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.MAX_SAFE_INTEGER + 1,
    '5',
    null,
    undefined,
  ])('rejects %s', (value) => {
    expect(isPositiveSafeInteger(value)).toBe(false);
  });
});
