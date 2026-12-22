import { ProductState } from '../../product-state/types/product-state.type.js';
import { PriceAdjustment } from '../types/price-adjustment.type.js';
import { PriceChangeResult } from '../types/price-change-result.type.js';

/**
 * Pricing Manager: manages a product's selling price and makes sure every
 * pricing operation respects the product's business rules and monetary
 * integrity. Product State only guarantees the price is a valid monetary
 * value; the Pricing Manager decides how it may change and calculates the
 * resulting prices.
 *
 * This is the public contract. Its work is split across focused
 * sub-services, one folder each:
 * - pricing-invariants        price, adjustment and product rules
 * - price-calculation         preview an adjusted price
 * - selling-price-change      set a new price
 * - selling-price-adjustment  raise or lower by a percentage or amount
 *
 * Monetary integrity: all arithmetic runs in whole minor units (cents),
 * percentages in integer basis points, rounded half-up to the cent, so
 * results never carry floating-point drift. Prices stay in the product's
 * currency; the currency itself is not changed here.
 *
 * Every operation is synchronous, deterministic and framework-independent.
 */
export abstract class PricingManagerService {
  /** @see SellingPriceChangeService.changeSellingPrice */
  abstract changeSellingPrice(
    state: ProductState,
    newSellingPrice: number,
  ): PriceChangeResult;

  /** @see SellingPriceAdjustmentService.adjustSellingPrice */
  abstract adjustSellingPrice(
    state: ProductState,
    adjustment: PriceAdjustment,
  ): PriceChangeResult;

  /** @see PriceCalculationService.calculateAdjustedPrice */
  abstract calculateAdjustedPrice(
    state: ProductState,
    adjustment: PriceAdjustment,
  ): number;
}
