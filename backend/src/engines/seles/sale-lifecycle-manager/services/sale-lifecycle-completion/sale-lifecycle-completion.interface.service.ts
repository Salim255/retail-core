import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { CompleteSaleCommand } from '../../types/complete-sale-command.type.js';

/**
 * Complete Sale: moves a successfully finalized purchase into its
 * terminal completed state (PENDING_PAYMENT -> COMPLETED). The sale
 * becomes a permanent historical record.
 *
 * Actors: called once payment has succeeded.
 *
 * Rules:
 * - the command is meant for this sale
 * - the sale is PENDING_PAYMENT: an OPEN sale must go through checkout
 *
 * Precondition owned by the caller: the payment is confirmed. This
 * component does not process payments.
 */
export abstract class SaleLifecycleCompletionService {
  /**
   * @returns the new immutable COMPLETED state; the given state is never
   *   modified.
   * @throws InvalidSaleLifecycleError naming the violated rule.
   * @throws InvalidSaleStateError if the state is invalid.
   */
  abstract completeSale(
    currentState: SaleState,
    command: CompleteSaleCommand,
  ): SaleState;
}
