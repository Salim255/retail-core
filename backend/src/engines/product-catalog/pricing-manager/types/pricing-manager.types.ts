import { ProductState } from '../../product-state/types/product-state.types.js';

/** PERCENTAGE: value is a percent (15 = 15%); FIXED_AMOUNT: value is money. */
export type PriceAdjustmentMethod = 'PERCENTAGE' | 'FIXED_AMOUNT';

export type PriceAdjustmentDirection = 'INCREASE' | 'DECREASE';

/**
 * A relative price change, e.g. "+15%" or "-5.00":
 * { method: 'PERCENTAGE', direction: 'INCREASE', value: 15 }
 * { method: 'FIXED_AMOUNT', direction: 'DECREASE', value: 5 }
 */
export interface PriceAdjustment {
  readonly method: PriceAdjustmentMethod;
  readonly direction: PriceAdjustmentDirection;
  /** Positive, at most 2 decimals. */
  readonly value: number;
}

/** The outcome of a price change, in the product's currency. */
export interface PriceChangeResult {
  readonly state: ProductState;
  readonly previousPrice: number;
  readonly newPrice: number;
  /** newPrice - previousPrice: negative for a decrease, 0 if unchanged. */
  readonly priceDifference: number;
}

/** Identifies which pricing rule was violated. */
export enum PricingErrorCode {
  INVALID_SELLING_PRICE = 'INVALID_SELLING_PRICE',
  PRICE_BELOW_MINIMUM = 'PRICE_BELOW_MINIMUM',
  INVALID_PRICE_ADJUSTMENT = 'INVALID_PRICE_ADJUSTMENT',
  INVALID_ADJUSTMENT_METHOD = 'INVALID_ADJUSTMENT_METHOD',
  INVALID_ADJUSTMENT_DIRECTION = 'INVALID_ADJUSTMENT_DIRECTION',
  INVALID_ADJUSTMENT_VALUE = 'INVALID_ADJUSTMENT_VALUE',
  PRODUCT_ARCHIVED = 'PRODUCT_ARCHIVED',
}
