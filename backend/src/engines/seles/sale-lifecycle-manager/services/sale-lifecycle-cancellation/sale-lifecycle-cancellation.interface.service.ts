import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { CancelSaleCommand } from '../../types/cancel-sale-command.type.js';

/**
 * Cancel Sale: permanently terminates an eligible purchase
 * (OPEN | PENDING_PAYMENT -> CANCELLED). No further changes are possible.
 *
 * Actors: the cashier or a supervisor, when the customer abandons the
 * purchase.
 *
 * Rules:
 * - the command is meant for this sale
 * - the sale is OPEN or PENDING_PAYMENT: a completed sale is a permanent
 *   record and cannot be cancelled
 *
 * Precondition owned by the caller: reservations and payment attempts of
 * a pending checkout are released.
 */
export abstract class SaleLifecycleCancellationService {
  /**
   * @returns the new immutable CANCELLED state; the given state is never
   *   modified.
   * @throws InvalidSaleLifecycleError naming the violated rule.
   * @throws InvalidSaleStateError if the state is invalid.
   */
  abstract cancelSale(
    currentState: SaleState,
    command: CancelSaleCommand,
  ): SaleState;
}
