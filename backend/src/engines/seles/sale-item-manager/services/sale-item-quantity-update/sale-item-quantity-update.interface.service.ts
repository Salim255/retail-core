import { StockState } from '../../../../inventory/inventory-stock-state/types/stock-state.type.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleItemChangeResult } from '../../types/sale-item-change-result.type.js';

/**
 * Update Item Quantity: changes the requested quantity of an existing
 * purchase line.
 *
 * Example: the customer takes 2 of the 3 breads back: the bread line goes
 * from 3 to 1 unit.
 *
 * Rules, in order:
 * - the quantity is a positive whole number (to drop a line, remove it)
 * - the sale is OPEN
 * - the line exists in the sale
 * - the stock is the line's product stock at the sale's location
 * - when the quantity grows, the available stock covers it; lowering a
 *   quantity is always allowed
 *
 * The line keeps its captured product name, SKU and unit price.
 */
export abstract class SaleItemQuantityUpdateService {
  /**
   * @returns the new immutable sale, with the line's previous and new
   *   quantity; the given sale is never modified.
   * @throws InvalidSaleItemChangeError naming the violated rule.
   * @throws InvalidSaleStateError or InvalidStockStateError if a given
   *   state is invalid.
   */
  abstract updateSaleItemQuantity(
    sale: SaleState,
    saleItemId: string,
    quantity: number,
    stock: StockState,
  ): SaleItemChangeResult;
}
