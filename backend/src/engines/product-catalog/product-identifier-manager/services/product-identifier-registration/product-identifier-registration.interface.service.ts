import { ProductState } from '../../../product-state/types/product-state.types.js';

/**
 * Product Identifier Registration: checks a newly created product's
 * identifiers against the catalog before it is added, so no two products
 * ever share a product id, SKU or barcode.
 */
export abstract class ProductIdentifierRegistrationService {
  /**
   * Verifies the new product's id, SKU and barcode (if any) are all unused.
   * @param products the products already in the catalog; never modified.
   * @throws InvalidProductIdentifierError naming the identifier in use.
   * @throws InvalidProductStateError if the state is invalid.
   */
  abstract validateNewProductIdentifiers(
    state: ProductState,
    products: readonly ProductState[],
  ): void;
}
