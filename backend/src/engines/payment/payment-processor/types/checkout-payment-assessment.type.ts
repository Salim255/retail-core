import { CheckoutPaymentCondition } from './checkout-payment-condition.type.js';

/**
 * Authoritative payment information for the Checkout Manager, derived
 * from the checkout's Payment States, never from a condition the caller
 * supplied. Amounts are in cents.
 */
export interface CheckoutPaymentAssessment {
  readonly checkoutId: string;
  readonly saleId: string;
  readonly currency: string;
  /** The checkout's locked obligation. */
  readonly requiredAmount: number;
  readonly condition: CheckoutPaymentCondition;
  /** Applied by the successful attempt; 0 when there is none. */
  readonly confirmedAppliedAmount: number;
  readonly successfulPaymentId: string | null;
  readonly unresolvedPaymentId: string | null;
}
