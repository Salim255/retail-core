import { ProductState } from '../../../product-state/types/product-state.types.js';
import { ProductIdentifierChange } from '../../types/product-identifier-manager.types.js';

/**
 * Product Identifier Barcode Removal: removes a product's barcode, e.g.
 * when it was assigned by mistake. Removing can never cause a clash, so no
 * catalog check is needed.
 */
export abstract class ProductIdentifierBarcodeRemovalService {
  /**
   * Removes the barcode.
   * @returns the new immutable state with the previous barcode and null;
   *   the given state is never modified.
   * @throws InvalidProductIdentifierError if the product is archived.
   * @throws InvalidProductStateError if the state is invalid.
   */
  abstract removeProductBarcode(state: ProductState): ProductIdentifierChange;
}
