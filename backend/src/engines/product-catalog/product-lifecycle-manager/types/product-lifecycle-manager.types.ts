import {
  ProductState,
  ProductStatus,
} from '../../product-state/types/product-state.types.js';

/**
 * The business steps of a product's life:
 * - ACTIVATE    a prepared (DRAFT) product goes on sale for the first time
 * - DEACTIVATE  an ACTIVE product is temporarily disabled
 * - REACTIVATE  an INACTIVE product goes back on sale
 * - ARCHIVE      a product is permanently archived (ARCHIVED)
 */
export type ProductLifecycleAction =
  'ACTIVATE' | 'DEACTIVATE' | 'REACTIVATE' | 'ARCHIVE';

/** Where an action may start and where it leads. */
export interface ProductLifecycleRule {
  readonly from: readonly ProductStatus[];
  readonly to: ProductStatus;
}

/** The outcome of a lifecycle step. */
export interface ProductLifecycleChange {
  readonly state: ProductState;
  readonly action: ProductLifecycleAction;
  readonly previousStatus: ProductStatus;
  readonly newStatus: ProductStatus;
}

/** Identifies which lifecycle rule was violated. */
export enum ProductLifecycleErrorCode {
  LIFECYCLE_ACTION_NOT_ALLOWED = 'LIFECYCLE_ACTION_NOT_ALLOWED',
  SELLING_PRICE_REQUIRED = 'SELLING_PRICE_REQUIRED',
}
