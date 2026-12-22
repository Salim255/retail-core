import { PriceAdjustmentDirection } from './price-adjustment-direction.type.js';
import { PriceAdjustmentMethod } from './price-adjustment-method.type.js';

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
