import { PAYMENT_LIFECYCLE_ERROR_MESSAGES } from '../constants/payment-lifecycle-manager.constants.js';
import { PaymentLifecycleErrorCode } from '../types/payment-lifecycle-error-code.enum.js';

/** Thrown when a payment transition breaks a lifecycle rule. */
export class InvalidPaymentLifecycleError extends Error {
  constructor(readonly code: PaymentLifecycleErrorCode) {
    super(PAYMENT_LIFECYCLE_ERROR_MESSAGES[code]);
    this.name = 'InvalidPaymentLifecycleError';
  }
}
