import { ProductState } from '../../../product-state/types/product-state.type.js';
import { ProductDetailsUpdate } from '../../types/product-details-update.type.js';
import { ProductUpdateResult } from '../../types/product-update-result.type.js';

/**
 * Product Details Update: changes a product's descriptive information:
 * name and description. Only the fields present in the request change;
 * everything else, including category, status and price, stays as it is.
 */
export abstract class ProductDetailsUpdateService {
  /**
   * Applies the requested detail changes.
   * @returns the new immutable state and the fields that actually changed;
   *   the given state is never modified.
   * @throws InvalidProductChangeError if the request is empty or invalid, or
   *   the product is archived.
   * @throws InvalidProductStateError if the state or a new value is invalid.
   */
  abstract updateProductDetails(
    state: ProductState,
    request: ProductDetailsUpdate,
  ): ProductUpdateResult;
}
