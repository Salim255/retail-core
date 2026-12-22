import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { PaymentStatus } from '../../../payment-state/types/payment-status.type.js';

/**
 * Payment Lifecycle Eligibility: read-only questions about where a
 * payment stands in its lifecycle.
 *
 *   Status      Terminal  Unresolved
 *   PENDING     no        yes
 *   PROCESSING  no        yes
 *   UNCERTAIN   no        yes
 *   SUCCEEDED   yes       no
 *   FAILED      yes       no
 *   CANCELLED   yes       no
 *
 * canTransitionTo checks structural eligibility only: PROCESSING ->
 * SUCCEEDED is permitted, yet proves nothing about money; the success
 * operation still needs trusted, consistent evidence. Terminal does not
 * mean another attempt is allowed: SUCCEEDED blocks the checkout for good
 * (Payment Manager).
 */
export abstract class PaymentLifecycleEligibilityService {
  /**
   * @throws InvalidPaymentStateError if the payment is invalid.
   * @throws InvalidPaymentLifecycleError: INVALID_TARGET_STATUS.
   */
  abstract canTransitionTo(
    currentPayment: PaymentState,
    targetStatus: PaymentStatus,
  ): boolean;

  /** @throws InvalidPaymentStateError if the payment is invalid. */
  abstract isTerminalPayment(currentPayment: PaymentState): boolean;

  /** @throws InvalidPaymentStateError if the payment is invalid. */
  abstract isUnresolvedPayment(currentPayment: PaymentState): boolean;
}
