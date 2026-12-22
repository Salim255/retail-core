import { StockState } from '../../../inventory-stock-state/types/stock-state.type.js';
import { TransferRequest } from '../../types/transfer-request.type.js';
import { TransferResult } from '../../types/transfer-result.type.js';

/**
 * Stock Transfer: moves available stock of one product from a source
 * location to a destination location as one all-or-nothing step.
 *
 * - Source: physical quantity decreases; reserved quantity is unchanged,
 *   so only available (unreserved) stock can leave.
 * - Destination: physical quantity increases; reserved quantity is unchanged.
 * - The total physical quantity across both locations never changes.
 */
export abstract class StockTransferService {
  /**
   * Moves `request.quantity` units from `source` to `destination`.
   * Every check runs before either new state is built, so a transfer either
   * fully succeeds or throws without producing anything.
   * @returns both new immutable states and the transfer record; the given
   *   states are never modified.
   * @throws InvalidTransferError if the request or route is invalid, the
   *   source lacks available stock, or the destination would overflow.
   * @throws InvalidStockStateError if either state is invalid.
   */
  abstract transferStock(
    source: StockState,
    destination: StockState,
    request: TransferRequest,
  ): TransferResult;
}
