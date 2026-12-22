import { ProductState } from '../../../product-state/types/product-state.types.js';
import { PriceAdjustment } from '../../types/pricing-manager.types.js';

/**
 * Pricing Invariants: the single place where pricing rules are enforced,
 * on top of Product State's own "valid monetary value" guarantee.
 *
 * Invariants:
 * - a selling price is a finite number with at most 2 decimals
 * - pricing operations never set a price below 0.01
 * - an adjustment has a known method and direction and a positive value
 *   with at most 2 decimals
 * - the price of an ARCHIVED product cannot change
 *
 * Every method throws InvalidPricingError naming the violated rule, except
 * where noted.
 */
export abstract class PricingInvariantsService {
  /** Finite number -> at least the minimum selling price -> at most 2 decimals. */
  abstract validateSellingPrice(price: number): void;

  /** Object -> method -> direction -> value. */
  abstract validatePriceAdjustment(adjustment: PriceAdjustment): void;

  /**
   * Verifies the product state is valid and its price may still change.
   * @throws InvalidProductStateError if the state is invalid.
   */
  abstract validateProductIsPriceable(state: ProductState): void;
}
