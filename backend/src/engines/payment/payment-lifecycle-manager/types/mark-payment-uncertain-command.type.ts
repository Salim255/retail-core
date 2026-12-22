import { PaymentMethodResult } from '../../payment-method-handler/types/payment-method-result.type.js';

/**
 * Records that the monetary outcome of a payment is unresolved. The result must come from
 * the trusted internal execution or resolution capability (the Payment
 * Method Handler, coordinated by the Payment Processor); the caller never
 * supplies monetary fields of its own.
 */
export interface MarkPaymentUncertainCommand {
  readonly paymentId: string;
  readonly result: PaymentMethodResult;
}
