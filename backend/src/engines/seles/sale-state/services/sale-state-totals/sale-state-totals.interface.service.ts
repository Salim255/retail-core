import { SaleItemTotal } from '../../types/sale-item-total.type.js';
import { SaleState } from '../../types/sale-state.type.js';

/**
 * Sale State Totals: the amounts derived from a sale's items. Totals are
 * never stored, so they can never disagree with the items; they are summed
 * in whole minor units (cents), so they carry no floating-point drift.
 */
export abstract class SaleStateTotalsService {
  /**
   * Each item with its total (quantity x unit price), as a frozen list.
   * @throws InvalidSaleStateError if the state is invalid.
   */
  abstract calculateSaleItemTotals(state: SaleState): readonly SaleItemTotal[];

  /**
   * The sum of all item totals, in the sale's currency; 0 for no items.
   * @throws InvalidSaleStateError if the state is invalid.
   */
  abstract calculateSaleTotal(state: SaleState): number;

  /**
   * The number of units across all items.
   * @throws InvalidSaleStateError if the state is invalid.
   */
  abstract countSaleUnits(state: SaleState): number;
}
