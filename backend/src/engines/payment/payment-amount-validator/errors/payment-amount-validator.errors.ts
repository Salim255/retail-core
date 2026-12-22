import { PAYMENT_AMOUNT_ERROR_MESSAGES } from '../constants/payment-amount-validator.constants.js';
import { PaymentAmountErrorCode } from '../types/payment-amount-error-code.enum.js';

/** Thrown when a monetary amount or relationship is not correct. */
export class InvalidPaymentAmountError extends Error {
  constructor(readonly code: PaymentAmountErrorCode) {
    super(PAYMENT_AMOUNT_ERROR_MESSAGES[code]);
    this.name = 'InvalidPaymentAmountError';
  }
}
