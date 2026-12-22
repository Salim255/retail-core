import { PaymentMethod } from '../../payment-state/types/payment-method.type.js';
import { PaymentMethodOutcome } from './payment-method-outcome.type.js';

/**
 * The normalized outcome of one payment operation, the same shape for
 * every method. It does not replace Payment State: the Payment Processor
 * and Payment Lifecycle Manager later use it to update the payment.
 * Amounts are in minor units (cents).
 */
export interface PaymentMethodResult {
  /** The executed payment attempt. */
  readonly paymentId: string;
  /** The associated purchase. */
  readonly saleId: string;
  /** The associated checkout. */
  readonly checkoutId: string;
  /** The method used. */
  readonly method: PaymentMethod;
  /** The payment currency, preserved. */
  readonly currency: string;
  /** The original monetary obligation, preserved. */
  readonly requiredAmount: number;
  readonly outcome: PaymentMethodOutcome;
  /** Confirmed gross amount received. */
  readonly receivedAmount: number;
  /** Confirmed amount applied to the purchase. */
  readonly appliedAmount: number;
  /** Confirmed amount returned to the customer. */
  readonly changeAmount: number;
  /** Why the outcome is FAILED or UNCERTAIN; null when it SUCCEEDED. */
  readonly reason: string | null;
}
