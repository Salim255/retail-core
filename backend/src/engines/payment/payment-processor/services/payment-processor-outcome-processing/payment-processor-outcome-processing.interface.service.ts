import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { PaymentProcessingResult } from '../../types/payment-processing-result.type.js';
import { ProcessPaymentOutcomeCommand } from '../../types/process-payment-outcome-command.type.js';

/**
 * Payment Processor Outcome Processing: stage 3 of an execution. The
 * evidence of the monetary operation (stage 2, the simulated cash or card
 * capability) is interpreted by the Payment Method Handler, whose result
 * the Payment Lifecycle Manager accepts:
 *
 *   evidence -> Payment Method Handler (normalize, amounts checked by the
 *   Payment Amount Validator) -> Payment Lifecycle Manager
 *     SUCCEEDED  confirmed collection
 *     FAILED     confirmed non-collection
 *     UNCERTAIN  unknown outcome
 *
 * A credible monetary discrepancy becomes UNCERTAIN; malformed or
 * unrelated evidence is rejected and never authorizes a success or a
 * failure. A rejection leaves the payment PROCESSING, which is still
 * unresolved: no other attempt may start until its outcome is known.
 */
export abstract class PaymentProcessorOutcomeProcessingService {
  /**
   * Command (object, only paymentId and evidence, non-blank id, evidence
   * object) -> payment (valid, the named one, not terminal, PROCESSING)
   * -> the handler's normalized result -> the matching lifecycle
   * transition.
   * @returns the payment, the result and a preserved copy of the
   *   original evidence, deeply frozen; no input is modified.
   * @throws InvalidPaymentProcessingError or the owning component's error
   *   naming the first violated rule.
   */
  abstract processPaymentOutcome(
    currentPayment: PaymentState,
    command: ProcessPaymentOutcomeCommand,
  ): PaymentProcessingResult;
}
