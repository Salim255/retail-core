import { PAYMENT_METHOD_HANDLER_ERROR_MESSAGES } from '../constants/payment-method-handler.constants.js';
import { PaymentMethodHandlerErrorCode } from '../types/payment-method-handler-error-code.enum.js';

/** Thrown when a payment method operation breaks a handler rule. */
export class InvalidPaymentMethodHandlingError extends Error {
  constructor(readonly code: PaymentMethodHandlerErrorCode) {
    super(PAYMENT_METHOD_HANDLER_ERROR_MESSAGES[code]);
    this.name = 'InvalidPaymentMethodHandlingError';
  }
}
