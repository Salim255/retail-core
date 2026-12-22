import { StockState } from '../../../inventory-stock-state/types/stock-state.type.js';
import { StockChangeResult } from '../../types/stock-change-result.type.js';
import { StockCountRequest } from '../../types/stock-count-request.type.js';

/**
 * Stock Adjustment: corrects physical quantity to what was actually
 * counted (ADJUSTMENT), up or down. Reserved quantity is left unchanged,
 * so a count below the reserved quantity is rejected.
 * Allowed reasons: INVENTORY_COUNT.
 */
export abstract class StockAdjustmentService {
  /**
   * Sets the physical quantity to `request.countedQuantity`.
   * A count equal to the current quantity is accepted as a zero change.
   * @returns the new immutable state and a record of the change; the given
   *   state is never modified.
   * @throws InvalidStockChangeError if the request is invalid or the count
   *   is below the reserved quantity.
   * @throws InvalidStockStateError if the given state is invalid.
   */
  abstract adjustStockToCountedQuantity(
    state: StockState,
    request: StockCountRequest,
  ): StockChangeResult;
}
