import { CheckoutState } from '../../../../seles/checkout-manager/types/checkout-state.type.js';
import { PaymentState } from '../../../../payment/payment-state/types/payment-state.type.js';

/**
 * Payment Attempt Validation: a checkout may have several attempts, but
 * at most one successful and at most one unresolved. The whole history
 * of the checkout counts, not only its latest attempt; other checkouts'
 * attempts never block it.
 *
 * An UNCERTAIN attempt is not a failure: money may already have been
 * collected, so a new attempt could charge the customer twice. Only a
 * definitive FAILED or a safe CANCELLED permits another attempt
 * (NEW_ATTEMPT_ALLOWED_AFTER).
 */
export abstract class PaymentAttemptValidationService {
  /**
   * Checkout id -> valid payment collection -> for the checkout's
   * attempts: at most one successful (integrity) -> none successful ->
   * none unresolved.
   * @throws InvalidPaymentManagementError naming the first violated rule.
   * @throws InvalidPaymentStateError if a payment record is invalid.
   */
  abstract assertPaymentAttemptAllowed(
    checkoutId: string,
    existingPayments: readonly PaymentState[],
  ): void;

  /**
   * Rejects an inconsistent history: every attempt of the checkout must
   * belong to its sale, require its amount and use its currency.
   * @throws InvalidPaymentManagementError naming the first violated rule.
   * @throws InvalidPaymentStateError if a payment record is invalid.
   */
  abstract assertPaymentHistoryIsConsistent(
    checkout: CheckoutState,
    existingPayments: readonly PaymentState[],
  ): void;
}
