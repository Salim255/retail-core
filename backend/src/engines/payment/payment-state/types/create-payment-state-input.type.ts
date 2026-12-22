import { PaymentMethod } from './payment-method.type.js';

/**
 * What a caller supplies to record a new payment attempt. Status,
 * currency and the confirmed amounts are set by the factory: a payment
 * cannot be created already SUCCEEDED.
 */
export interface CreatePaymentStateInput {
  readonly paymentId: string;
  readonly saleId: string;
  readonly checkoutId: string;
  readonly method: PaymentMethod;
  /** In minor units (cents); positive. */
  readonly requiredAmount: number;
}
