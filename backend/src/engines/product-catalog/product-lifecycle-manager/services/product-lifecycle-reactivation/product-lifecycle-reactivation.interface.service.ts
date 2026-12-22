import { ProductState } from '../../../product-state/types/product-state.types.js';
import { ProductLifecycleChange } from '../../types/product-lifecycle-manager.types.js';

/**
 * Product Reactivation: puts a temporarily disabled product back on sale.
 * The product must still be ready for sale.
 */
export abstract class ProductLifecycleReactivationService {
  /**
   * Moves the product from INACTIVE to ACTIVE.
   * @returns the new immutable state with the previous and new status; the
   *   given state is never modified.
   * @throws InvalidProductLifecycleError if the product is not INACTIVE,
   *   or is not ready for sale (no selling price).
   * @throws InvalidProductStateError if the state is invalid.
   */
  abstract reactivateProduct(state: ProductState): ProductLifecycleChange;
}
