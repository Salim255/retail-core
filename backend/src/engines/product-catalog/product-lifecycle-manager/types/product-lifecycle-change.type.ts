import { ProductState } from '../../product-state/types/product-state.type.js';
import { ProductStatus } from '../../product-state/types/product-status.type.js';
import { ProductLifecycleAction } from './product-lifecycle-action.type.js';

/** The outcome of a lifecycle step. */
export interface ProductLifecycleChange {
  readonly state: ProductState;
  readonly action: ProductLifecycleAction;
  readonly previousStatus: ProductStatus;
  readonly newStatus: ProductStatus;
}
