import { ProductState } from '../../../product-state/types/product-state.types.js';
import { PriceAdjustment } from '../../types/pricing-manager.types.js';

/**
 * Price Calculation: works out the price an adjustment would produce,
 * without changing the product. Used to preview a price change, or to
 * quote a discounted price.
 */
export abstract class PriceCalculationService {
  /**
   * The product's price after the adjustment, rounded half-up to the cent.
   * Works for any valid product, archived ones included, since nothing
   * changes.
   * @throws InvalidPricingError if the adjustment is invalid or the result
   *   is below the minimum selling price.
   * @throws InvalidProductStateError if the state is invalid.
   */
  abstract calculateAdjustedPrice(
    state: ProductState,
    adjustment: PriceAdjustment,
  ): number;
}
