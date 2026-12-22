import { StockState } from '../../../inventory-stock-state/types/inventory-stock-state.types.js';
import { TransferRequest } from '../../types/inventory-transfer.types.js';

/**
 * Transfer Invariants: the single place where transfer invariants are
 * enforced, before any stock is touched.
 *
 * Invariants:
 * - the request is an object with a non-empty, non-whitespace transfer id
 * - the transfer quantity is a positive safe integer
 * - source and destination hold the same product
 * - source and destination are different locations
 *
 * Request invariants run in a fixed order: is an object -> transfer id ->
 * quantity. Route invariants (same product -> different locations) are
 * separate, because they need two validated stock states.
 */
export abstract class TransferInvariantsService {
  /**
   * Verifies the request invariants of a transfer.
   * @throws InvalidTransferError naming the first violated invariant.
   */
  abstract validateTransferRequest(request: TransferRequest): void;

  /**
   * Verifies the route invariants: two (valid) stock states hold the same
   * product at different locations.
   * @throws InvalidTransferError naming the first violated invariant.
   */
  abstract validateTransferRoute(
    source: StockState,
    destination: StockState,
  ): void;
}
