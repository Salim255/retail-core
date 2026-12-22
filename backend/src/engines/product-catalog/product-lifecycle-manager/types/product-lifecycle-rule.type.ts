import { ProductStatus } from '../../product-state/types/product-status.type.js';

/** Where an action may start and where it leads. */
export interface ProductLifecycleRule {
  readonly from: readonly ProductStatus[];
  readonly to: ProductStatus;
}
