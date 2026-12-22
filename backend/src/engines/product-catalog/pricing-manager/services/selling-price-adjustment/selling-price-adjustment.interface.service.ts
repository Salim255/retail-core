import { ProductState } from '../../../product-state/types/product-state.type.js';
import { PriceAdjustment } from '../../types/price-adjustment.type.js';
import { PriceChangeResult } from '../../types/price-change-result.type.js';

/**
 * Selling Price Adjustment: changes a product's price relative to its
 * current price, by a percentage or a fixed amount, up or down.
 */
export abstract class SellingPriceAdjustmentService {
  /**
   * Applies the adjustment to the product's current price.
   * @returns the new immutable state, the previous and new price and their
   *   difference; the given state is never modified.
   * @throws InvalidPricingError if the adjustment is invalid, the product
   *   is archived, or the result is below the minimum selling price.
   * @throws InvalidProductStateError if the state is invalid.
   */
  abstract adjustSellingPrice(
    state: ProductState,
    adjustment: PriceAdjustment,
  ): PriceChangeResult;
}
