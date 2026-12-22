import { PaymentMethodResult } from '../../payment-method-handler/types/payment-method-result.type.js';

/**
 * Terminates a payment with a trusted, definitive FAILED execution result. The result must come from
 * the trusted internal execution or resolution capability (the Payment
 * Method Handler, coordinated by the Payment Processor); the caller never
 * supplies monetary fields of its own.
 */
export interface MarkPaymentFailedCommand {
  readonly paymentId: string;
  readonly result: PaymentMethodResult;
}
