import {
  CHECKOUT_ERROR_MESSAGES,
  CHECKOUT_STATE_ERROR_MESSAGES,
} from '../constants/checkout-manager.constants.js';
import { CheckoutErrorCode } from '../types/checkout-error-code.enum.js';
import { CheckoutStateErrorCode } from '../types/checkout-state-error-code.enum.js';

/** Thrown when a checkout state breaks a Checkout State rule (CS-xx). */
export class InvalidCheckoutStateError extends Error {
  constructor(readonly code: CheckoutStateErrorCode) {
    super(CHECKOUT_STATE_ERROR_MESSAGES[code]);
    this.name = 'InvalidCheckoutStateError';
  }
}

/** Thrown when a checkout operation breaks a Checkout Manager rule. */
export class InvalidCheckoutError extends Error {
  constructor(readonly code: CheckoutErrorCode) {
    super(CHECKOUT_ERROR_MESSAGES[code]);
    this.name = 'InvalidCheckoutError';
  }
}
