import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { PaymentResolutionResult } from '../../types/payment-resolution-result.type.js';
import { ResolvePaymentCommand } from '../../types/resolve-payment-command.type.js';

/**
 * Payment Processor Uncertainty Resolution: determines what happened to
 * the original operation of an UNCERTAIN payment, without charging again.
 *
 *   Execution                        Resolution
 *   attempts to collect money        determines what previously happened
 *   starts from PENDING              starts from UNCERTAIN
 *   may perform a monetary operation must not perform another charge
 *   creates an execution outcome     establishes the original outcome
 *
 * Rules: PPR-01 the payment is UNCERTAIN; PPR-02 the evidence belongs to
 * the original attempt and its original execution; PPR-03 no new charge:
 * the evidence carries no command, the original one is reused; PPR-04 a
 * confirmed collection meets the exact obligation and PPR-05 a confirmed
 * failure is a definitive non-collection (both judged by the Payment
 * Method Handler); PPR-06 inconclusive evidence leaves it UNCERTAIN;
 * PPR-07, PPR-08 the original and resolution evidence are preserved;
 * PPR-09 terminal payments are never resolved again.
 */
export abstract class PaymentProcessorUncertaintyResolutionService {
  /**
   * Command (object, only paymentId and evidence, non-blank id) ->
   * evidence (object, only paymentId, originalExecution and
   * inspectionEvidence, both present) -> payment (valid, the named one,
   * not terminal, UNCERTAIN) -> the evidence names this attempt -> its
   * original execution explains an unknown outcome -> the inspection of
   * that same operation, normalized by the Payment Method Handler ->
   * SUCCEEDED or FAILED through the Lifecycle Manager, or unchanged.
   * @returns the payment, the result, a preserved copy of the evidence
   *   and whether it is resolved, deeply frozen; no input is modified.
   * @throws InvalidPaymentProcessingError or the owning component's error
   *   naming the first violated rule.
   */
  abstract resolvePayment(
    currentPayment: PaymentState,
    command: ResolvePaymentCommand,
  ): PaymentResolutionResult;
}
