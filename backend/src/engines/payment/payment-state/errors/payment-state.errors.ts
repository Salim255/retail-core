import { PAYMENT_STATE_ERROR_MESSAGES } from '../constants/payment-state.constants.js';
import { PaymentStateErrorCode } from '../types/payment-state-error-code.enum.js';

/** Thrown when a payment state, or a change to one, breaks a PS rule. */
export class InvalidPaymentStateError extends Error {
  constructor(readonly code: PaymentStateErrorCode) {
    super(PAYMENT_STATE_ERROR_MESSAGES[code]);
    this.name = 'InvalidPaymentStateError';
  }
}
