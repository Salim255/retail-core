import { MINIMUM_SELLING_PRICE_IN_MINOR_UNITS } from '../../pricing-manager/constants/pricing-manager.constants.js';
import { toMinorUnits } from '../../pricing-manager/utils/pricing-manager.utils.js';
import { ProductState } from '../../product-state/types/product-state.type.js';
import { PRODUCT_LIFECYCLE_RULES } from '../constants/product-lifecycle-manager.constants.js';
import { ProductLifecycleAction } from '../types/product-lifecycle-action.type.js';
import { ProductLifecycleChange } from '../types/product-lifecycle-change.type.js';

/** True if the action may start from the product's current status. */
export function isLifecycleActionAllowedFrom(
  state: ProductState,
  action: ProductLifecycleAction,
): boolean {
  return PRODUCT_LIFECYCLE_RULES[action].from.includes(state.status);
}

/** True if the action puts the product on sale (leads to ACTIVE). */
export function isLifecycleActionGoingOnSale(
  action: ProductLifecycleAction,
): boolean {
  return PRODUCT_LIFECYCLE_RULES[action].to === 'ACTIVE';
}

/** True if the product meets every requirement for going on sale. */
export function isProductReadyForSale(state: ProductState): boolean {
  return (
    toMinorUnits(state.sellingPrice) >= MINIMUM_SELLING_PRICE_IN_MINOR_UNITS
  );
}

/** Builds the frozen result of a lifecycle step. */
export function buildProductLifecycleChange(
  before: ProductState,
  after: ProductState,
  action: ProductLifecycleAction,
): ProductLifecycleChange {
  return Object.freeze({
    state: after,
    action,
    previousStatus: before.status,
    newStatus: after.status,
  });
}
