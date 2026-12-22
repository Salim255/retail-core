import { CheckoutState } from '../../../../seles/checkout-manager/types/checkout-state.type.js';
import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { CheckoutPaymentAssessment } from '../../types/checkout-payment-assessment.type.js';

/**
 * Payment Processor Checkout Assessment: authoritative payment information
 * for the Checkout Manager, derived from the checkout's Payment States. It
 * replaces the payment evidence the Checkout Manager used to receive.
 *
 *   Required  Attempts                    Condition
 *   12.10     none                        NO_PAYMENT
 *   12.10     FAILED (and/or CANCELLED)   NO_PAYMENT
 *   12.10     PENDING, PROCESSING or      UNRESOLVED
 *             UNCERTAIN
 *   12.10     FAILED, SUCCEEDED           SATISFIED
 *   0.00      none                        NOT_REQUIRED
 *   12.10     two successful              integrity error
 *   12.10     SUCCEEDED, UNCERTAIN        integrity error
 *   12.10     a success requiring 10.00   integrity error
 *   0.00      any attempt                 integrity error
 *
 * Read-only: it accepts no condition from the caller and never completes
 * the sale; the Checkout Manager still applies its own rules.
 */
export abstract class PaymentProcessorCheckoutAssessmentService {
  /**
   * Checkout valid -> collection valid, ids unique -> a zero total has no
   * attempts (PPI-10) -> every attempt matches the checkout's sale,
   * amount and currency -> at most one success (PPI-02) -> at most one
   * unresolved, none beside a success (PPI-03, PPI-04) -> condition.
   * @returns a frozen assessment; no input is modified.
   * @throws InvalidPaymentProcessingError, InvalidPaymentManagementError,
   *   InvalidCheckoutStateError or InvalidPaymentStateError naming the
   *   first integrity violation.
   */
  abstract assessCheckoutPayment(
    checkout: CheckoutState,
    payments: readonly PaymentState[],
  ): CheckoutPaymentAssessment;
}
