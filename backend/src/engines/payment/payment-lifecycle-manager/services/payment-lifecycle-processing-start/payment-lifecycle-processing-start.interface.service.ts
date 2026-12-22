import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { StartPaymentProcessingCommand } from '../../types/start-payment-processing-command.type.js';

/**
 * Payment Lifecycle Processing Start: moves a PENDING payment into
 * execution. PROCESSING means execution has begun, not that money was
 * collected.
 *
 * Example: PAY-001 EUR 12.10 PENDING -> PROCESSING, applied still 0.
 *
 * The Payment Processor calls it once its own execution preconditions
 * hold; the lifecycle cannot tell whether the checkout is still payable.
 */
export abstract class PaymentLifecycleProcessingStartService {
  /**
   * Command (PLM-02) -> payment valid (PLM-01) -> PENDING (PLM-03) ->
   * PROCESSING (PLM-04), amounts, identity and associations unchanged
   * (PLM-05, PLM-06).
   * @returns a new frozen Payment State; the original is unchanged (PLM-07).
   * @throws InvalidPaymentLifecycleError or InvalidPaymentStateError.
   */
  abstract startPaymentProcessing(
    currentPayment: PaymentState,
    command: StartPaymentProcessingCommand,
  ): PaymentState;
}
