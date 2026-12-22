import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleItemChangeResult } from '../../types/sale-item-change-result.type.js';

/**
 * Remove Sale Item: removes a particular purchase line from the sale.
 *
 * Example: the customer decides against the coffee: its line is removed;
 * milk and bread stay, in their order.
 *
 * Rules, in order:
 * - the sale is OPEN
 * - the line exists in the sale
 *
 * Removing the last line leaves an empty, still OPEN sale.
 */
export abstract class SaleItemRemovalService {
  /**
   * @returns the new immutable sale, with the removed line's previous
   *   quantity and 0; the given sale is never modified.
   * @throws InvalidSaleItemChangeError naming the violated rule.
   * @throws InvalidSaleStateError if the sale is invalid.
   */
  abstract removeSaleItem(
    sale: SaleState,
    saleItemId: string,
  ): SaleItemChangeResult;
}
