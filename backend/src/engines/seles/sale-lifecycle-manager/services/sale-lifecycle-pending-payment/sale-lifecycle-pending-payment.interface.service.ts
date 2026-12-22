import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { MarkSalePendingPaymentCommand } from '../../types/mark-sale-pending-payment-command.type.js';

/**
 * Mark Sale Pending Payment: moves a prepared OPEN sale into the payment
 * stage (OPEN -> PENDING_PAYMENT). From then on its products, quantities,
 * prices and customer are locked; its total does not change.
 *
 * Actors: the cashier starts checkout once every product is scanned.
 *
 * Rules:
 * - the command is meant for this sale
 * - the sale is OPEN (the only status checkout starts from)
 * - the sale has at least one item
 *
 * Example: SAL-001, OPEN, 3 products, 6 units, EUR 12.10, editable
 *       -> SAL-001, PENDING_PAYMENT, 3 products, 6 units, EUR 12.10, locked
 */
export abstract class SaleLifecyclePendingPaymentService {
  /**
   * @returns the new immutable PENDING_PAYMENT state; the given state is never
   *   modified.
   * @throws InvalidSaleLifecycleError naming the violated rule.
   * @throws InvalidSaleStateError if the state is invalid.
   */
  abstract markSalePendingPayment(
    currentState: SaleState,
    command: MarkSalePendingPaymentCommand,
  ): SaleState;
}
