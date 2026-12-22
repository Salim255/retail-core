import { ProductState } from '../../../product-state/types/product-state.types.js';
import { ProductIdentifierChange } from '../../types/product-identifier-manager.types.js';

/**
 * Product Identifier SKU Change: gives a product a new SKU that no other
 * product uses. Product State allows SKU changes only while the product is
 * DRAFT, so a product's SKU is settled before it goes on sale.
 */
export abstract class ProductIdentifierSkuChangeService {
  /**
   * Changes the product's SKU.
   * @param products the products in the catalog, used to check uniqueness.
   * @returns the new immutable state with the previous and new SKU; the
   *   given state is never modified.
   * @throws InvalidProductIdentifierError if the product is not registered,
   *   is archived, or the SKU is used by another product.
   * @throws InvalidProductStateError if the state or SKU is invalid, or the
   *   product is no longer DRAFT.
   */
  abstract changeProductSku(
    state: ProductState,
    sku: string,
    products: readonly ProductState[],
  ): ProductIdentifierChange;
}
