import { ProductState } from '../../../../product-catalog/product-state/types/product-state.type.js';
import { StockState } from '../../../../inventory/inventory-stock-state/types/stock-state.type.js';
import { SaleItemState } from '../../../sale-state/types/sale-item-state.type.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleItemAddition } from '../../types/sale-item-addition.type.js';

/**
 * Sale Item Invariants: the single place where purchase line rules are
 * enforced, before any sale state is touched.
 *
 * Request:
 * - an addition names a non-blank sale item id and a positive whole
 *   quantity; a quantity update is a positive whole number
 * Sale:
 * - purchase lines change only while the sale is OPEN
 * - a line to update or remove exists in the sale
 * - a new line's sale item id is not used by another line of the sale
 * - clearing requires at least one line
 * Product Catalog:
 * - the product is valid and sellable in its current status
 * - the product is priced in the sale's currency
 * Inventory:
 * - the stock given is the product's stock at the sale's location
 * - the available stock covers the line's resulting quantity
 */
export abstract class SaleItemInvariantsService {
  /**
   * Object -> sale item id -> quantity.
   * @throws InvalidSaleItemChangeError naming the first violated rule.
   */
  abstract validateSaleItemAddition(request: SaleItemAddition): void;

  /** @throws InvalidSaleItemChangeError: INVALID_QUANTITY. */
  abstract validateQuantity(quantity: number): void;

  /**
   * Valid sale -> OPEN.
   * @throws InvalidSaleStateError if the sale is invalid.
   * @throws InvalidSaleItemChangeError: SALE_NOT_OPEN.
   */
  abstract validateSaleIsOpen(sale: SaleState): void;

  /**
   * The purchase line with this id.
   * @throws InvalidSaleItemChangeError: INVALID_SALE_ITEM_ID or
   *   SALE_ITEM_NOT_FOUND.
   */
  abstract validateSaleItemExists(
    sale: SaleState,
    saleItemId: string,
  ): SaleItemState;

  /** @throws InvalidSaleItemChangeError: DUPLICATE_SALE_ITEM_ID. */
  abstract validateSaleItemIdIsUnique(
    sale: SaleState,
    saleItemId: string,
  ): void;

  /** @throws InvalidSaleItemChangeError: SALE_HAS_NO_ITEMS. */
  abstract validateSaleHasItems(sale: SaleState): void;

  /**
   * Valid product -> sellable (ACTIVE).
   * @throws InvalidProductStateError if the product is invalid.
   * @throws InvalidSaleItemChangeError: PRODUCT_NOT_SELLABLE.
   */
  abstract validateProductIsSellable(product: ProductState): void;

  /** @throws InvalidSaleItemChangeError: CURRENCY_MISMATCH. */
  abstract validateProductCurrency(
    sale: SaleState,
    product: ProductState,
  ): void;

  /**
   * Valid stock -> for this product -> at the sale's location.
   * @throws InvalidStockStateError if the stock state is invalid.
   * @throws InvalidSaleItemChangeError: STOCK_MISMATCH.
   */
  abstract validateStockMatches(
    stock: StockState,
    productId: string,
    locationId: string,
  ): void;

  /** @throws InvalidSaleItemChangeError: INSUFFICIENT_STOCK. */
  abstract validateStockIsSufficient(stock: StockState, quantity: number): void;
}
