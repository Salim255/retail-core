import { PaymentMethodResult } from '../../payment-method-handler/types/payment-method-result.type.js';

/**
 * Confirms a payment with a trusted SUCCEEDED execution result. The result must come from
 * the trusted internal execution or resolution capability (the Payment
 * Method Handler, coordinated by the Payment Processor); the caller never
 * supplies monetary fields of its own.
 */
export interface MarkPaymentSucceededCommand {
  readonly paymentId: string;
  readonly result: PaymentMethodResult;
}
