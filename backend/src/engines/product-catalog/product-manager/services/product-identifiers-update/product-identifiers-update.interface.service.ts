import { ProductState } from '../../../product-state/types/product-state.types.js';
import {
  ProductIdentifiersUpdate,
  ProductUpdateResult,
} from '../../types/product-manager.types.js';

/**
 * Product Identifiers Update: changes the codes that identify a product at
 * checkout and in the warehouse: SKU and barcode. Only the fields present
 * in the request change. The SKU can only change while the product is
 * DRAFT (a Product State rule); the barcode can be set or removed any time
 * the product is editable.
 */
export abstract class ProductIdentifiersUpdateService {
  /**
   * Applies the requested identifier changes.
   * @returns the new immutable state and the fields that actually changed;
   *   the given state is never modified.
   * @throws InvalidProductChangeError if the request is empty or invalid, or
   *   the product is archived.
   * @throws InvalidProductStateError if the state or a new value is invalid,
   *   or the SKU changes outside DRAFT.
   */
  abstract updateProductIdentifiers(
    state: ProductState,
    request: ProductIdentifiersUpdate,
  ): ProductUpdateResult;
}
