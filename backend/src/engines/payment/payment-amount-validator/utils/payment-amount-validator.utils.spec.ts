import { isFiniteNumber, isObject } from './payment-amount-validator.utils.js';

describe('payment amount validator utils', () => {
  it.each<[unknown, boolean]>([
    [0, true],
    [-1.5, true],
    [Number.MAX_SAFE_INTEGER + 1, true],
    [Number.NaN, false],
    [Infinity, false],
    ['12', false],
    [null, false],
  ])('isFiniteNumber(%p) is %p', (value, expected) => {
    expect(isFiniteNumber(value)).toBe(expected);
  });

  it('isObject', () => {
    expect(isObject({})).toBe(true);
    expect(isObject(null)).toBe(false);
    expect(isObject(1210)).toBe(false);
  });
});
