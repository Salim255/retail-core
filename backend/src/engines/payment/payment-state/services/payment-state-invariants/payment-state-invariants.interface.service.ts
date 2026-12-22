import { PaymentState } from '../../types/payment-state.type.js';

/**
 * Payment State Invariants: the single place where the local rules of a
 * payment attempt are enforced. The transition rules (PS-04, PS-05,
 * PS-06, PS-07 and PS-09 immutability, PS-20 terminal) compare two states
 * and are enforced by Payment State Transition.
 *
 * Identity:
 * - PS-01 paymentId, PS-02 saleId, PS-03 checkoutId are non-blank strings
 * - PS-06 method is CASH or CARD
 * - PS-07 currency is supported (SUPPORTED_PAYMENT_CURRENCIES)
 * - PS-16 status is recognised
 *
 * Monetary (whole minor units), checked by the Payment Amount Validator,
 * the single source of monetary rules, and reported with these codes:
 * - PS-08 required is a positive safe integer
 * - PS-10 received, PS-11 applied, PS-12 change are non-negative safe
 *   integers (rejects fractions, NaN, Infinity, unsafe values)
 * - PS-13 applied <= required
 * - PS-14 received = applied + change
 * - PS-15 a card payment has no change
 *
 * Status (also through the Payment Amount Validator):
 * - PS-18 a SUCCEEDED card payment received exactly the required amount
 * - PS-17 a SUCCEEDED payment applied the entire required amount
 * - PS-19 any other status has no confirmed amounts (received, applied
 *   and change are 0)
 *
 * Cross-component conditions (checkout exists, id globally unique,
 * amount matches the checkout, payment genuinely succeeded) belong to the
 * Payment Manager and Payment Processor, not here.
 */
export abstract class PaymentStateInvariantsService {
  /**
   * Verifies every invariant, in the order listed. Never corrects a value.
   * @throws InvalidPaymentStateError naming the first violated rule.
   */
  abstract validatePaymentState(state: PaymentState): void;
}
