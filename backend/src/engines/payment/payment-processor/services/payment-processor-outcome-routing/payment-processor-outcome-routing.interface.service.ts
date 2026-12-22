import { PaymentMethodResult } from '../../../payment-method-handler/types/payment-method-result.type.js';
import { PaymentState } from '../../../payment-state/types/payment-state.type.js';

/**
 * Payment Processor Outcome Routing: turns a normalized result into the
 * Payment Lifecycle Manager transition it calls for. The processor never
 * changes a status itself.
 *
 *   Outcome     Execution                 Resolution
 *   SUCCEEDED   markPaymentSucceeded()    markPaymentSucceeded()
 *   FAILED      markPaymentFailed()       markPaymentFailed()
 *   UNCERTAIN   markPaymentUncertain()    none: stays UNCERTAIN
 *   other       rejected                  rejected
 */
export abstract class PaymentProcessorOutcomeRoutingService {
  /**
   * Applies the outcome of an execution to a PROCESSING payment.
   * @returns the new frozen Payment State.
   * @throws InvalidPaymentProcessingError for an unknown outcome.
   * @throws InvalidPaymentLifecycleError if the Lifecycle Manager refuses.
   */
  abstract applyExecutionOutcome(
    currentPayment: PaymentState,
    methodResult: PaymentMethodResult,
  ): PaymentState;

  /**
   * Applies the outcome of a resolution to an UNCERTAIN payment. An
   * inconclusive result returns the same payment: there is no same-status
   * transition (PPR-06).
   * @throws InvalidPaymentProcessingError for an unknown outcome.
   * @throws InvalidPaymentLifecycleError if the Lifecycle Manager refuses.
   */
  abstract applyResolutionOutcome(
    currentPayment: PaymentState,
    methodResult: PaymentMethodResult,
  ): PaymentState;
}
