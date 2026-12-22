import { ProductState } from '../../../product-state/types/product-state.types.js';
import { ProductLifecycleAction } from '../../types/product-lifecycle-manager.types.js';

/**
 * Lifecycle Invariants: the single place where lifecycle rules are
 * enforced, on top of Product State's allowed status transitions.
 *
 * Invariants:
 * - each step starts only from its own statuses (PRODUCT_LIFECYCLE_RULES)
 * - a product goes on sale only once it is ready: it has a selling price
 *   of at least 0.01
 *
 * Every method throws InvalidProductLifecycleError naming the violated
 * rule, except where noted.
 */
export abstract class ProductLifecycleInvariantsService {
  /**
   * Valid product state -> the action may start from its status.
   * @throws InvalidProductStateError if the state is invalid.
   */
  abstract validateLifecycleAction(
    state: ProductState,
    action: ProductLifecycleAction,
  ): void;

  /** Verifies the product meets every requirement for going on sale. */
  abstract validateProductIsReadyForSale(state: ProductState): void;
}
