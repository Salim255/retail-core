import { ProductState } from '../../../product-state/types/product-state.types.js';
import { ProductLifecycleChange } from '../../types/product-lifecycle-manager.types.js';

/**
 * Product Activation: puts a prepared product on sale for the first time.
 * Creating a product never makes it sellable on its own; it stays DRAFT
 * until it is ready and explicitly activated.
 */
export abstract class ProductLifecycleActivationService {
  /**
   * Moves the product from DRAFT to ACTIVE.
   * @returns the new immutable state with the previous and new status; the
   *   given state is never modified.
   * @throws InvalidProductLifecycleError if the product is not DRAFT,
   *   or is not ready for sale (no selling price).
   * @throws InvalidProductStateError if the state is invalid.
   */
  abstract activateProduct(state: ProductState): ProductLifecycleChange;
}
