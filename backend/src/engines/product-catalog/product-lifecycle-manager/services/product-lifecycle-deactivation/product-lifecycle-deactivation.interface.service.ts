import { ProductState } from '../../../product-state/types/product-state.types.js';
import { ProductLifecycleChange } from '../../types/product-lifecycle-manager.types.js';

/**
 * Product Deactivation: temporarily disables an active product, e.g. a
 * seasonal item or a recall. It can no longer be sold or purchased, but
 * its stock is still tracked and it can be reactivated.
 */
export abstract class ProductLifecycleDeactivationService {
  /**
   * Moves the product from ACTIVE to INACTIVE.
   * @returns the new immutable state with the previous and new status; the
   *   given state is never modified.
   * @throws InvalidProductLifecycleError if the product is not ACTIVE.
   * @throws InvalidProductStateError if the state is invalid.
   */
  abstract deactivateProduct(state: ProductState): ProductLifecycleChange;
}
