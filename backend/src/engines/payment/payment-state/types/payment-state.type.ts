import { PaymentMethod } from './payment-method.type.js';
import { PaymentStatus } from './payment-status.type.js';

/**
 * The authoritative business information of one payment attempt. A
 * checkout may have several attempts (a declined card, then cash); each
 * keeps its own record and identity.
 *
 * Amounts are whole minor units (cents): 1210 = EUR 12.10. They are
 * confirmed amounts, not requested ones: zero on an unresolved attempt
 * means nothing is confirmed here, not that no external charge happened.
 */
export interface PaymentState {
  /** Permanent, opaque, case-sensitive identity of the attempt. */
  readonly paymentId: string;
  /** The customer purchase it pays for; permanent. */
  readonly saleId: string;
  /** The checkout attempt it pays for; permanent. */
  readonly checkoutId: string;

  /** Permanent: switching from card to cash is a new attempt. */
  readonly method: PaymentMethod;
  /** Permanent. */
  readonly currency: string;

  /** Amount the checkout requires; positive and permanent. */
  readonly requiredAmount: number;

  /** Confirmed gross amount received. */
  readonly receivedAmount: number;
  /** Amount retained and applied to the purchase. */
  readonly appliedAmount: number;
  /** Confirmed amount returned as cash change. */
  readonly changeAmount: number;

  readonly status: PaymentStatus;
}
