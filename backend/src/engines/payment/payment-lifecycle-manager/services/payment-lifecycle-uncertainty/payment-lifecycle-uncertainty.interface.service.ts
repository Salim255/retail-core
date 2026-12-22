import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { MarkPaymentUncertainCommand } from '../../types/mark-payment-uncertain-command.type.js';

/**
 * Payment Lifecycle Uncertainty: records that the monetary outcome of a
 * payment cannot be established, e.g. the terminal response was lost.
 * Marking it FAILED instead could charge the customer twice; UNCERTAIN
 * blocks new attempts until the payment is resolved.
 *
 * Resolution reuses markPaymentSucceeded or markPaymentFailed with
 * trusted resolution evidence; the lifecycle never executes another
 * payment to resolve it. While the outcome stays unknown the payment
 * stays UNCERTAIN: UNCERTAIN -> UNCERTAIN is not a transition.
 *
 * Zero normalized amounts do not prove that no money was collected. The
 * result and its reason are not stored in Payment State: the caller (the
 * Payment Processor) keeps the evidence for resolution.
 */
export abstract class PaymentLifecycleUncertaintyService {
  /**
   * Command -> payment valid -> PROCESSING only (PLM-29) -> result
   * belongs to the payment, same required amount and currency (PLM-31,
   * PLM-33) -> UNCERTAIN outcome (PLM-30) -> a reason (PLM-32) -> zero
   * amounts (PLM-34) -> UNCERTAIN, not terminal (PLM-35); it can never
   * be started again (PLM-36).
   * @returns a new frozen UNCERTAIN Payment State.
   * @throws InvalidPaymentLifecycleError or InvalidPaymentStateError.
   */
  abstract markPaymentUncertain(
    currentPayment: PaymentState,
    command: MarkPaymentUncertainCommand,
  ): PaymentState;
}
