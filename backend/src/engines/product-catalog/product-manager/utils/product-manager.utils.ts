import {
  ProductState,
  ProposedProductState,
} from '../../product-state/types/product-state.types.js';
import {
  ProductManagedField,
  ProductUpdateResult,
} from '../types/product-manager.types.js';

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
  return Object.freeze({
    state: after,
    changedFields: Object.freeze(
      requestedFields.filter((field) => before[field] !== after[field]),
    ),
  });
}
