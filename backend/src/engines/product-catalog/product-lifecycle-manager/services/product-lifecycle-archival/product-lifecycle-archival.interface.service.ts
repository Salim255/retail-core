import { ProductState } from '../../../product-state/types/product-state.types.js';
import { ProductLifecycleChange } from '../../types/product-lifecycle-manager.types.js';

/**
 * Product Archival: permanently archives a product from the catalog.
 * Archiving is final: an ARCHIVED product never comes back and its
 * information, identifiers and price are frozen.
 */
export abstract class ProductLifecycleArchivalService {
  /**
   * Moves the product from DRAFT, ACTIVE or INACTIVE to ARCHIVED.
   * @returns the new immutable state with the previous and new status; the
   *   given state is never modified.
   * @throws InvalidProductLifecycleError if the product is not DRAFT, ACTIVE or INACTIVE.
   * @throws InvalidProductStateError if the state is invalid.
   */
  abstract archiveProduct(state: ProductState): ProductLifecycleChange;
}
