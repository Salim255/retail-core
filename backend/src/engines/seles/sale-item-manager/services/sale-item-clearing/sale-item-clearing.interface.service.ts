import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleItemsClearResult } from '../../types/sale-items-clear-result.type.js';

/**
 * Clear Sale Items: removes all purchase lines without cancelling the
 * sale.
 *
 * Example: the customer wants to start over: milk, bread and coffee are
 * all removed; SAL-001 stays OPEN, with its customer, ready for scanning.
 *
 * Rules, in order:
 * - the sale is OPEN
 * - the sale has at least one line
 *
 * The status, customer, currency and identity of the sale do not change.
 */
export abstract class SaleItemClearingService {
  /**
   * @returns the new immutable, empty sale and the lines it held; the
   *   given sale is never modified.
   * @throws InvalidSaleItemChangeError naming the violated rule.
   * @throws InvalidSaleStateError if the sale is invalid.
   */
  abstract clearSaleItems(sale: SaleState): SaleItemsClearResult;
}
