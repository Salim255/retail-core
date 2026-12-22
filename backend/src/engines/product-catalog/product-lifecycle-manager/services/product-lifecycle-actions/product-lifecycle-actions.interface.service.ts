import { ProductState } from '../../../product-state/types/product-state.types.js';
import { ProductLifecycleAction } from '../../types/product-lifecycle-manager.types.js';

/**
 * Lifecycle Actions: tells which lifecycle steps a product can take right
 * now, e.g. to show only the valid buttons in a back-office screen.
 */
export abstract class ProductLifecycleActionsService {
  /**
   * The steps that would succeed for the product, in lifecycle order, as a
   * frozen list. Steps that put the product on sale are listed only when
   * it is ready for sale. Empty for an ARCHIVED product.
   * @throws InvalidProductStateError if the state is invalid.
   */
  abstract getAvailableLifecycleActions(
    state: ProductState,
  ): readonly ProductLifecycleAction[];
}
