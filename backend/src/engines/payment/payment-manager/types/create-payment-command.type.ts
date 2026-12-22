import { PaymentMethod } from '../../payment-state/types/payment-method.type.js';

/**
 * A request to create a payment attempt for a prepared checkout. There is
 * no amount: the caller must not decide what the customer owes. The
 * required amount always comes from the authoritative Checkout State.
 */
export interface CreatePaymentCommand {
  /** Caller-supplied, globally unique, never reused. */
  readonly paymentId: string;
  readonly saleId: string;
  readonly checkoutId: string;
  readonly method: PaymentMethod;
}
