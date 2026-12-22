import { PaymentState } from '../../../payment-state/types/payment-state.type.js';

/**
 * Payment Processor Retry Protection: the same obligation is never
 * collected twice through an unsafe retry. For checkout CHK-001 (EUR
 * 12.10):
 *
 *   Existing attempt   Another attempt
 *   none               permitted
 *   PENDING            blocked
 *   PROCESSING         blocked
 *   UNCERTAIN          blocked: money may already be collected
 *   FAILED             potentially permitted
 *   CANCELLED          potentially permitted
 *   SUCCEEDED          blocked
 *
 * The Payment Manager owns that policy (NEW_ATTEMPT_ALLOWED_AFTER); this
 * service enforces it again right before execution, and protects the
 * collection invariants of a checkout's attempts:
 *   N(successful) <= 1, N(unresolved) <= 1, never both,
 *   sum of applied amounts in {0, required amount}.
 * A zero applied amount does not prove the customer was not charged: an
 * UNCERTAIN attempt still blocks any other.
 *
 * These checks protect the supplied authoritative collection during
 * sequential execution; concurrency guarantees come later.
 */
export abstract class PaymentProcessorRetryProtectionService {
  /**
   * PPE-10, PPE-11: no other attempt of the payment's checkout has
   * succeeded or is unresolved; the payment itself is left out.
   * @throws InvalidPaymentManagementError (CHECKOUT_ALREADY_PAID,
   *   UNRESOLVED_PAYMENT_ATTEMPT, ...) from the Payment Manager.
   */
  abstract assertNoCompetingAttempt(
    currentPayment: PaymentState,
    payments: readonly PaymentState[],
  ): void;

  /**
   * PPI-03, PPI-04: at most one unresolved attempt, and none beside a
   * success. At most one success (PPI-02) is the Payment Manager's check.
   * @throws InvalidPaymentProcessingError naming the violated invariant.
   */
  abstract assertCheckoutPaymentsAreSafe(
    checkoutPayments: readonly PaymentState[],
  ): void;
}
