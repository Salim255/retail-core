import { ProductState } from '../../../product-state/types/product-state.types.js';
import { ProductIdentifierChange } from '../../types/product-identifier-manager.types.js';

/**
 * Product Identifier Barcode Assignment: gives a product a barcode (or a
 * new one) that no other product uses, so a scan at checkout always finds
 * exactly one product.
 */
export abstract class ProductIdentifierBarcodeAssignmentService {
  /**
   * Assigns the barcode.
   * @param products the products in the catalog, used to check uniqueness.
   * @returns the new immutable state with the previous and new barcode; the
   *   given state is never modified.
   * @throws InvalidProductIdentifierError if no barcode is given, the
   *   product is not registered, is archived, or the barcode is used by
   *   another product.
   * @throws InvalidProductStateError if the state or barcode is invalid.
   */
  abstract assignProductBarcode(
    state: ProductState,
    barcode: string,
    products: readonly ProductState[],
  ): ProductIdentifierChange;
}
