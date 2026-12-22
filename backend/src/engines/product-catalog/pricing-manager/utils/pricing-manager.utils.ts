import { ProductState } from '../../product-state/types/product-state.type.js';
import { isValidSellingPrice } from '../../product-state/utils/product-state.utils.js';
import {
  BASIS_POINTS_PER_PERCENT,
  MINOR_UNITS_PER_MAJOR_UNIT,
  PRICE_ADJUSTMENT_DIRECTIONS,
  PRICE_ADJUSTMENT_METHODS,
} from '../constants/pricing-manager.constants.js';
import { PriceAdjustment } from '../types/price-adjustment.type.js';
import { PriceAdjustmentDirection } from '../types/price-adjustment-direction.type.js';
import { PriceAdjustmentMethod } from '../types/price-adjustment-method.type.js';
import { PriceChangeResult } from '../types/price-change-result.type.js';

export function isPriceAdjustmentMethod(
  value: unknown,
): value is PriceAdjustmentMethod {
  return (PRICE_ADJUSTMENT_METHODS as readonly unknown[]).includes(value);
}

export function isPriceAdjustmentDirection(
  value: unknown,
): value is PriceAdjustmentDirection {
  return (PRICE_ADJUSTMENT_DIRECTIONS as readonly unknown[]).includes(value);
}

/** True for finite numbers above 0 with at most 2 decimals. */
export function isPositiveTwoDecimalNumber(value: unknown): value is number {
  return isValidSellingPrice(value) && value > 0;
}

/** 1299.99 -> 129999. Exact for values with at most 2 decimals. */
export function toMinorUnits(amount: number): number {
  return Math.round(amount * MINOR_UNITS_PER_MAJOR_UNIT);
}

/** 129999 -> 1299.99. */
export function fromMinorUnits(minorUnits: number): number {
  return minorUnits / MINOR_UNITS_PER_MAJOR_UNIT;
}

/**
 * The amount an adjustment adds or removes, in minor units. A percentage
 * is applied in integer basis points and rounded half-up to the cent:
 * 15% of 1299.99 = 194.9985 -> 195.00.
 */
export function calculateAdjustmentAmountInMinorUnits(
  priceInMinorUnits: number,
  adjustment: PriceAdjustment,
): number {
  if (adjustment.method === 'FIXED_AMOUNT') {
    return toMinorUnits(adjustment.value);
  }
  const basisPoints = Math.round(adjustment.value * BASIS_POINTS_PER_PERCENT);
  return Math.round(
    (priceInMinorUnits * basisPoints) / (100 * BASIS_POINTS_PER_PERCENT),
  );
}

/** The price after the adjustment, in minor units; may be 0 or negative. */
export function applyPriceAdjustmentInMinorUnits(
  priceInMinorUnits: number,
  adjustment: PriceAdjustment,
): number {
  const amount = calculateAdjustmentAmountInMinorUnits(
    priceInMinorUnits,
    adjustment,
  );
  return adjustment.direction === 'INCREASE'
    ? priceInMinorUnits + amount
    : priceInMinorUnits - amount;
}

/** Builds the frozen result; the difference is computed in minor units. */
export function buildPriceChangeResult(
  before: ProductState,
  after: ProductState,
): PriceChangeResult {
  return Object.freeze({
    state: after,
    previousPrice: before.sellingPrice,
    newPrice: after.sellingPrice,
    priceDifference: fromMinorUnits(
      toMinorUnits(after.sellingPrice) - toMinorUnits(before.sellingPrice),
    ),
  });
}
