import { ProductState } from '../../product-state/types/product-state.type.js';
import { ProposedProductState } from '../../product-state/types/proposed-product-state.type.js';
import { ProductManagedField } from '../types/product-managed-field.type.js';
import { ProductUpdateResult } from '../types/product-update-result.type.js';
import { deepFreeze } from '../../../../shared/utils/deep-freeze.utils.js';

/** The fields of a request that are present (not undefined), in field order. */
export function getRequestedFields<F extends ProductManagedField>(
  request: Partial<Record<F, unknown>>,
  allowedFields: readonly F[],
): F[] {
  return allowedFields.filter((field) => request[field] !== undefined);
}

/**
 * Builds a full proposal from the current state, replacing only the
 * requested fields. Fields outside `fields` are never taken from the request.
 */
export function buildProposedProductState<F extends ProductManagedField>(
  current: ProductState,
  request: Partial<Record<F, unknown>>,
  fields: readonly F[],
): ProposedProductState {
  const { productId: _productId, ...proposal } = current;
  const changes = Object.fromEntries(
    fields.map((field) => [field, request[field]]),
  );
  return { ...proposal, ...changes } as ProposedProductState;
}

/** Builds the frozen result, listing the requested fields that changed. */
export function buildProductUpdateResult(
  before: ProductState,
  after: ProductState,
  requestedFields: readonly ProductManagedField[],
): ProductUpdateResult {
  return deepFreeze({
    state: after,
    changedFields: requestedFields.filter(
      (field) => before[field] !== after[field],
    ),
  });
}
