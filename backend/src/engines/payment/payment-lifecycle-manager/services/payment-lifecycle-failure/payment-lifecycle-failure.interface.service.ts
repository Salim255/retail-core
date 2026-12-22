import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { MarkPaymentFailedCommand } from '../../types/mark-payment-failed-command.type.js';

/**
 * Payment Lifecycle Failure: terminates a payment once it is definitively
 * established that it did not succeed and no funds were retained, e.g. a
 * declined card, or an UNCERTAIN payment resolved as not collected. A new
 * attempt may then be created (subject to the Payment Manager).
 *
 * A timeout or missing response is not a failure: it is UNCERTAIN, and an
 * UNCERTAIN result is rejected here.
 */
export abstract class PaymentLifecycleFailureService {
  /**
   * Command -> payment valid -> PROCESSING or UNCERTAIN (PLM-20) ->
   * result matches the payment (PLM-22) -> FAILED outcome (PLM-21) -> a
   * reason (PLM-27) -> nothing received, applied or returned (PLM-23..26)
   * -> FAILED, terminal (PLM-28).
   * @returns a new frozen FAILED Payment State.
   * @throws InvalidPaymentLifecycleError or InvalidPaymentStateError.
   */
  abstract markPaymentFailed(
    currentPayment: PaymentState,
    command: MarkPaymentFailedCommand,
  ): PaymentState;
}
