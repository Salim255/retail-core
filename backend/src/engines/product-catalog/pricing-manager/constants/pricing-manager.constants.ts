import { ProductStatus } from '../../product-state/types/product-status.type.js';
import { PriceAdjustmentDirection } from '../types/price-adjustment-direction.type.js';
import { PriceAdjustmentMethod } from '../types/price-adjustment-method.type.js';
import { PricingErrorCode } from '../types/pricing-error-code.enum.js';

export const PRICE_ADJUSTMENT_METHODS: readonly PriceAdjustmentMethod[] =
  Object.freeze(['PERCENTAGE', 'FIXED_AMOUNT']);

export const PRICE_ADJUSTMENT_DIRECTIONS: readonly PriceAdjustmentDirection[] =
  Object.freeze(['INCREASE', 'DECREASE']);

/** Prices are calculated in whole minor units (cents): 1 unit = 0.01. */
export const MINOR_UNITS_PER_MAJOR_UNIT = 100;

/**
 * The lowest selling price pricing operations may set, in minor units
 * (0.01). Product State accepts 0, but a priced product is never free.
 */
export const MINIMUM_SELLING_PRICE_IN_MINOR_UNITS = 1;

/** Percent values carry 2 decimals: 12.5% = 1250 basis points. */
export const BASIS_POINTS_PER_PERCENT = 100;

/** Statuses in which a product's price can no longer change. */
export const PRICE_LOCKED_PRODUCT_STATUSES: readonly ProductStatus[] =
  Object.freeze(['ARCHIVED']);

export const PRICING_ERROR_MESSAGES: Readonly<
  Record<PricingErrorCode, string>
> = Object.freeze({
  [PricingErrorCode.INVALID_SELLING_PRICE]:
    'Selling price must be a finite number with at most 2 decimals',
  [PricingErrorCode.PRICE_BELOW_MINIMUM]: 'Selling price must be at least 0.01',
  [PricingErrorCode.INVALID_PRICE_ADJUSTMENT]:
    'Price adjustment must be an object',
  [PricingErrorCode.INVALID_ADJUSTMENT_METHOD]: `Price adjustment method must be one of ${PRICE_ADJUSTMENT_METHODS.join(', ')}`,
  [PricingErrorCode.INVALID_ADJUSTMENT_DIRECTION]: `Price adjustment direction must be one of ${PRICE_ADJUSTMENT_DIRECTIONS.join(', ')}`,
  [PricingErrorCode.INVALID_ADJUSTMENT_VALUE]:
    'Price adjustment value must be a positive number with at most 2 decimals',
  [PricingErrorCode.PRODUCT_ARCHIVED]:
    'The price of an archived product cannot change',
});
