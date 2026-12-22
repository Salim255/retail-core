import { ProductState } from '../../../product-state/types/product-state.type.js';
import { PriceChangeResult } from '../../types/price-change-result.type.js';

/**
 * Selling Price Change: sets a product's selling price to a given value,
 * in the product's current currency.
 */
export abstract class SellingPriceChangeService {
  /**
   * Sets the new selling price.
   * @returns the new immutable state, the previous and new price and their
   *   difference; the given state is never modified.
   * @throws InvalidPricingError if the price is invalid, below the minimum,
   *   or the product is archived.
   * @throws InvalidProductStateError if the state is invalid.
   */
  abstract changeSellingPrice(
    state: ProductState,
    newSellingPrice: number,
  ): PriceChangeResult;
}
