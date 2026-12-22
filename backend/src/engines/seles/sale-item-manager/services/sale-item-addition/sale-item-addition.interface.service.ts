import { StockState } from '../../../../inventory/inventory-stock-state/types/stock-state.type.js';
import { ProductState } from '../../../../product-catalog/product-state/types/product-state.type.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleItemAddition } from '../../types/sale-item-addition.type.js';
import { SaleItemChangeResult } from '../../types/sale-item-change-result.type.js';

/**
 * Add Sale Item: adds a product to an open sale, or increases the quantity
 * of its existing purchase line.
 *
 * Example: SAL-001 is OPEN and empty. The cashier scans milk twice
 * (2 x EUR 1.50), bread three times (3 x EUR 1.20) and coffee once
 * (1 x EUR 5.50): three lines, total EUR 12.10. Scanning milk once more
 * raises its line to 3 units; no second milk line is created.
 *
 * Rules, in order:
 * - the addition names a non-blank sale item id and a positive whole
 *   quantity
 * - the sale is OPEN
 * - the product is valid, sellable (ACTIVE) and priced in the sale's
 *   currency
 * - the stock is the product's stock at the sale's location
 * - a new line's sale item id is not used by another line
 * - the available stock covers the line's resulting quantity (existing
 *   units plus the added ones)
 *
 * A new line captures the product's name, SKU and selling price now; an
 * existing line keeps the price it captured when it was first added.
 * Stock is only checked, never reserved: reserving happens at checkout.
 */
export abstract class SaleItemAdditionService {
  /**
   * @returns the new immutable sale, with the line's previous and new
   *   quantity; the given sale is never modified.
   * @throws InvalidSaleItemChangeError naming the violated rule.
   * @throws InvalidSaleStateError, InvalidProductStateError or
   *   InvalidStockStateError if a given state is invalid.
   */
  abstract addSaleItem(
    sale: SaleState,
    request: SaleItemAddition,
    product: ProductState,
    stock: StockState,
  ): SaleItemChangeResult;
}
