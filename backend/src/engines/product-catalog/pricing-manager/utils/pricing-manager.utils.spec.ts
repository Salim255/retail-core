import { ProductState } from '../../product-state/types/product-state.types.js';
import { PriceAdjustment } from '../types/pricing-manager.types.js';
import {
  applyPriceAdjustmentInMinorUnits,
  buildPriceChangeResult,
  calculateAdjustmentAmountInMinorUnits,
  fromMinorUnits,
  isPositiveTwoDecimalNumber,
  toMinorUnits,
} from './pricing-manager.utils.js';

describe('pricing manager utils', () => {
  const percent = (
    direction: PriceAdjustment['direction'],
    value: number,
  ): PriceAdjustment => ({ method: 'PERCENTAGE', direction, value });
  const amount = (
    direction: PriceAdjustment['direction'],
    value: number,
  ): PriceAdjustment => ({ method: 'FIXED_AMOUNT', direction, value });

  it.each([
    [1299.99, 129999],
    [19.99, 1999],
    [0.29, 29],
    [0.07, 7],
  ])('toMinorUnits(%s) -> %i', (major, minor) => {
    expect(toMinorUnits(major)).toBe(minor);
  });

  it.each([
    [129999, 1299.99],
    [30, 0.3],
    [-150, -1.5],
  ])('fromMinorUnits(%i) -> %s', (minor, major) => {
    expect(fromMinorUnits(minor)).toBe(major);
  });

  it.each([
    [0.01, true],
    [15, true],
    [12.5, true],
    [0, false],
    [-5, false],
    [12.345, false],
    [Number.NaN, false],
    ['5', false],
  ])('isPositiveTwoDecimalNumber(%s) -> %s', (value, expected) => {
    expect(isPositiveTwoDecimalNumber(value)).toBe(expected);
  });

  describe('calculateAdjustmentAmountInMinorUnits', () => {
    it.each<[number, PriceAdjustment, number]>([
      [129999, percent('INCREASE', 15), 19500], // 194.9985 -> 195.00
      [129999, percent('DECREASE', 12.5), 16250], // 162.49875 -> 162.50
      [5, percent('DECREASE', 50), 3], // 0.025 -> 0.03 (half-up)
      [1999, percent('DECREASE', 0.01), 0], // 0.0019990 -> 0.00
      [1999, amount('DECREASE', 5), 500],
      [20, amount('INCREASE', 0.1), 10],
    ])('%i with %o -> %i', (price, adjustment, expected) => {
      expect(calculateAdjustmentAmountInMinorUnits(price, adjustment)).toBe(
        expected,
      );
    });
  });

  it.each<[number, PriceAdjustment, number]>([
    [129999, percent('INCREASE', 15), 149499],
    [1999, percent('DECREASE', 10), 1799],
    [20, amount('INCREASE', 0.1), 30],
    [500, amount('DECREASE', 6), -100],
  ])('applyPriceAdjustmentInMinorUnits(%i, %o) -> %i', (price, adj, result) => {
    expect(applyPriceAdjustmentInMinorUnits(price, adj)).toBe(result);
  });

  it('builds a frozen result with an exact difference', () => {
    const before = { sellingPrice: 0.3 } as ProductState;
    const after = { sellingPrice: 0.1 } as ProductState;
    const result = buildPriceChangeResult(before, after);

    expect(result).toEqual({
      state: after,
      previousPrice: 0.3,
      newPrice: 0.1,
      priceDifference: -0.2,
    });
    expect(Object.isFrozen(result)).toBe(true);
  });
});
