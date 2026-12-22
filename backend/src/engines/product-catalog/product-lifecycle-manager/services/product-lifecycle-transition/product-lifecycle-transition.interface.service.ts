import { ProductState } from '../../../product-state/types/product-state.type.js';
import { ProductLifecycleAction } from '../../types/product-lifecycle-action.type.js';
import { ProductLifecycleChange } from '../../types/product-lifecycle-change.type.js';

/**
 * Lifecycle Transition: the shared mechanics of every lifecycle step. It
 * moves the product to the action's target status through Product State,
 * changing nothing else.
 *
 * Internal: callers use the named steps (activate, deactivate, reactivate,
 * archive), which add their own business checks before calling this.
 */
export abstract class ProductLifecycleTransitionService {
  /**
   * Performs the action.
   * @returns the new immutable state with the previous and new status.
   * @throws InvalidProductLifecycleError if the action is not allowed from
   *   the product's status.
   * @throws InvalidProductStateError if the state is invalid.
   */
  abstract performLifecycleAction(
    state: ProductState,
    action: ProductLifecycleAction,
  ): ProductLifecycleChange;
}
