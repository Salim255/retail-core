import { StockState } from '../../../inventory-stock-state/types/inventory-stock-state.types.js';

/**
 * Stock Availability Check: answers yes/no availability questions.
 * - "Is any stock available?"
 * - "Is there enough stock for a requested quantity?"
 * It only reads the state; it never changes it.
 */
export abstract class StockAvailabilityCheckService {
  /**
   * True if at least one unit is available (not reserved).
   * @throws InvalidStockStateError if the state is invalid.
   */
  abstract hasAvailableStock(state: StockState): boolean;

  /**
   * True if the available quantity covers `requestedQuantity`.
   * The requested quantity is checked before the state.
   * @throws InvalidAvailabilityRequestError if the requested quantity is invalid.
   * @throws InvalidStockStateError if the state is invalid.
   */
  abstract hasSufficientStock(
    state: StockState,
    requestedQuantity: number,
  ): boolean;
}
