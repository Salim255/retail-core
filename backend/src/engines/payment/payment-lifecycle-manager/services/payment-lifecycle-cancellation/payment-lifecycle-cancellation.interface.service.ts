import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { CancelPaymentCommand } from '../../types/cancel-payment-command.type.js';

/**
 * Payment Lifecycle Cancellation: terminates a payment before execution.
 *
 *   Status      Cancel?  Why not
 *   PENDING     yes
 *   PROCESSING  no       a monetary operation may be underway
 *   UNCERTAIN   no       money may already be collected
 *   SUCCEEDED   no       needs a refund, not a cancellation
 *   FAILED      no       already terminal
 *   CANCELLED   no       already terminal
 *
 * Switching from card to cash cancels the card attempt and creates a new
 * one (Payment Manager); the method of an attempt never changes. It does
 * not cancel the sale or release its reservations.
 */
export abstract class PaymentLifecycleCancellationService {
  /**
   * Command (PLM-38) -> payment valid -> PENDING (PLM-37) -> CANCELLED
   * (PLM-42), amounts zero (PLM-39), method and identity preserved
   * (PLM-40, PLM-41).
   * @returns a new frozen Payment State; the original is unchanged.
   * @throws InvalidPaymentLifecycleError or InvalidPaymentStateError.
   */
  abstract cancelPayment(
    currentPayment: PaymentState,
    command: CancelPaymentCommand,
  ): PaymentState;
}
