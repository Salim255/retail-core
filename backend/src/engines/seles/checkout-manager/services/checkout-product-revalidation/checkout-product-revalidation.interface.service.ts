import { ProductState } from '../../../../product-catalog/product-state/types/product-state.type.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';

/**
 * Checkout Product Revalidation: confirms, against the current Product
 * Catalog, that every product in the sale can still be sold. A product
 * may have been deactivated or archived since it was added.
 *
 * The prices captured in the sale are kept: a later catalog price change
 * does not alter a purchase already prepared.
 */
export abstract class CheckoutProductRevalidationService {
  /**
   * Product list -> for each sale item: product given -> sellable -> in
   * the sale's currency.
   * @throws InvalidCheckoutError naming the first violated rule.
   * @throws InvalidProductStateError if a product is invalid.
   */
  abstract revalidateProducts(
    sale: SaleState,
    products: readonly ProductState[],
  ): void;
}
