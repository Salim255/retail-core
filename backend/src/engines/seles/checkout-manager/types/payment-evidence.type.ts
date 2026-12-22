import { PaymentOutcome } from './payment-outcome.type.js';

/**
 * Proof of a payment outcome for one checkout. Supplied by the caller
 * until the Payment Engine exists; then it will come from there.
 */
export interface PaymentEvidence {
  /** Identity of the payment; non-blank. */
  readonly paymentId: string;
  /** The checkout the payment was made for. */
  readonly checkoutId: string;
  /** Amount paid, in minor units (cents). */
  readonly amount: number;
  /** ISO 4217 currency of the amount. */
  readonly currency: string;
  readonly outcome: PaymentOutcome;
}
