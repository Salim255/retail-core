import { StockState } from '../../../inventory-stock-state/types/stock-state.type.js';
import { StockChangeResult } from '../../types/stock-change-result.type.js';
import { StockMovementRequest } from '../../types/stock-movement-request.type.js';

/**
 * Stock Receiving: brings units into a location (INCOMING), increasing
 * physical quantity. Reserved quantity is left unchanged.
 * Allowed reasons: PURCHASE_RECEIPT, CUSTOMER_RETURN.
 */
export abstract class StockReceivingService {
  /**
   * Adds `request.quantity` units to the physical quantity.
   * @returns the new immutable state and a record of the change; the given
   *   state is never modified.
   * @throws InvalidStockChangeError if the request is invalid or the result
   *   would exceed the largest safe integer.
   * @throws InvalidStockStateError if the given state is invalid.
   */
  abstract receiveStock(
    state: StockState,
    request: StockMovementRequest,
  ): StockChangeResult;
}
