import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { ReopenSaleCommand } from '../../types/reopen-sale-command.type.js';

/**
 * Reopen Sale: returns a safely abandoned checkout to an editable state
 * (PENDING_PAYMENT -> OPEN), so products and the customer can change again.
 *
 * Actors: the cashier, when the customer wants to change the basket
 * before paying.
 *
 * Rules:
 * - the command is meant for this sale
 * - the sale is PENDING_PAYMENT
 *
 * Precondition owned by the caller: any reservations and payment attempts
 * tied to the checkout are resolved first. This component never touches
 * payments or inventory.
 */
export abstract class SaleLifecycleReopeningService {
  /**
   * @returns the new immutable OPEN state; the given state is never
   *   modified.
   * @throws InvalidSaleLifecycleError naming the violated rule.
   * @throws InvalidSaleStateError if the state is invalid.
   */
  abstract reopenSale(
    currentState: SaleState,
    command: ReopenSaleCommand,
  ): SaleState;
}
