import { PAYMENT_MANAGER_ERROR_MESSAGES } from '../constants/payment-manager.constants.js';
import { PaymentManagerErrorCode } from '../types/payment-manager-error-code.enum.js';

/** Thrown when a payment operation breaks a Payment Manager rule. */
export class InvalidPaymentManagementError extends Error {
  constructor(readonly code: PaymentManagerErrorCode) {
    super(PAYMENT_MANAGER_ERROR_MESSAGES[code]);
    this.name = 'InvalidPaymentManagementError';
  }
}
