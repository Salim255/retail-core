import { StockState } from '../../../inventory-stock-state/types/stock-state.type.js';
import { StockChangeResult } from '../../types/stock-change-result.type.js';
import { StockMovementRequest } from '../../types/stock-movement-request.type.js';

/**
 * Stock Removal: takes units out of a location (OUTGOING), decreasing
 * physical quantity. Only available (unreserved) units can be removed, so
 * reserved stock is always protected.
 * Allowed reasons: SALE, DAMAGE, LOSS.
 */
export abstract class StockRemovalService {
  /**
   * Removes `request.quantity` units from the physical quantity.
   * @returns the new immutable state and a record of the change; the given
   *   state is never modified.
   * @throws InvalidStockChangeError if the request is invalid or the quantity
   *   exceeds the available stock.
   * @throws InvalidStockStateError if the given state is invalid.
   */
  abstract removeStock(
    state: StockState,
    request: StockMovementRequest,
  ): StockChangeResult;
}
