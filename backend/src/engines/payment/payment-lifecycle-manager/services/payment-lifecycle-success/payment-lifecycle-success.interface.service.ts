import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { MarkPaymentSucceededCommand } from '../../types/mark-payment-succeeded-command.type.js';

/**
 * Payment Lifecycle Success: confirms a payment once trusted evidence
 * shows the full required amount was collected, straight from PROCESSING
 * or after resolving an UNCERTAIN payment.
 *
 *   Before  PROCESSING  required 1210  received 0     applied 0     change 0
 *   After   SUCCEEDED   required 1210  received 2000  applied 1210  change 790
 *
 * Status and amounts change in one validated transition, never one field
 * at a time. The result must come from the trusted execution or
 * resolution capability: this is not a way for callers to declare a
 * payment paid.
 */
export abstract class PaymentLifecycleSuccessService {
  /**
   * Command (PLM-10) -> payment valid -> PROCESSING or UNCERTAIN
   * (PLM-08) -> result matches the payment (PLM-10..13) -> SUCCEEDED
   * outcome (PLM-09) -> no reason (PLM-17) -> applied = required, received
   * = applied + change, no card change (PLM-14..16) -> one transition
   * (PLM-18, PLM-19).
   * @returns a new frozen SUCCEEDED Payment State.
   * @throws InvalidPaymentLifecycleError or InvalidPaymentStateError.
   */
  abstract markPaymentSucceeded(
    currentPayment: PaymentState,
    command: MarkPaymentSucceededCommand,
  ): PaymentState;
}
