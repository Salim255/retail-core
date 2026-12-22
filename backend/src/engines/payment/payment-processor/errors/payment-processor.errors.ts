import { PAYMENT_PROCESSOR_ERROR_MESSAGES } from '../constants/payment-processor.constants.js';
import { PaymentProcessorErrorCode } from '../types/payment-processor-error-code.enum.js';

/** Thrown when a payment operation breaks a Payment Processor rule. */
export class InvalidPaymentProcessingError extends Error {
  constructor(readonly code: PaymentProcessorErrorCode) {
    super(PAYMENT_PROCESSOR_ERROR_MESSAGES[code]);
    this.name = 'InvalidPaymentProcessingError';
  }
}
