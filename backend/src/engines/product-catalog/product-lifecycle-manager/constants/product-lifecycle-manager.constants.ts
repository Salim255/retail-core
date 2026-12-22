import { ProductStatus } from '../../product-state/types/product-status.type.js';
import { ProductLifecycleAction } from '../types/product-lifecycle-action.type.js';
import { ProductLifecycleErrorCode } from '../types/product-lifecycle-error-code.enum.js';
import { ProductLifecycleRule } from '../types/product-lifecycle-rule.type.js';
import { deepFreeze } from '../../../../shared/utils/deep-freeze.utils.js';

/** A frozen rule: the statuses an action starts from and where it leads. */
function lifecycleRule(
  from: ProductStatus[],
  to: ProductStatus,
): ProductLifecycleRule {
  return deepFreeze({ from, to });
}

/**
 * The lifecycle, step by step. Each action starts only from its listed
 * statuses, so every step is explicit: an INACTIVE product is
 * REACTIVATEd, not ACTIVATEd, and nothing leaves ARCHIVED.
 *
 *   DRAFT --ACTIVATE--> ACTIVE <--REACTIVATE-- INACTIVE
 *                         \------DEACTIVATE------^
 *   DRAFT | ACTIVE | INACTIVE --ARCHIVE--> ARCHIVED
 */
export const PRODUCT_LIFECYCLE_RULES: Readonly<
  Record<ProductLifecycleAction, ProductLifecycleRule>
> = Object.freeze({
  ACTIVATE: lifecycleRule(['DRAFT'], 'ACTIVE'),
  DEACTIVATE: lifecycleRule(['ACTIVE'], 'INACTIVE'),
  REACTIVATE: lifecycleRule(['INACTIVE'], 'ACTIVE'),
  ARCHIVE: lifecycleRule(['DRAFT', 'ACTIVE', 'INACTIVE'], 'ARCHIVED'),
});

/** Every action, in lifecycle order. */
export const PRODUCT_LIFECYCLE_ACTIONS: readonly ProductLifecycleAction[] =
  Object.freeze(['ACTIVATE', 'DEACTIVATE', 'REACTIVATE', 'ARCHIVE']);

export const PRODUCT_LIFECYCLE_ERROR_MESSAGES: Readonly<
  Record<ProductLifecycleErrorCode, string>
> = Object.freeze({
  [ProductLifecycleErrorCode.LIFECYCLE_ACTION_NOT_ALLOWED]:
    'This lifecycle step is not allowed from the product’s current status',
  [ProductLifecycleErrorCode.SELLING_PRICE_REQUIRED]:
    'A product needs a selling price of at least 0.01 before it can go on sale',
});
