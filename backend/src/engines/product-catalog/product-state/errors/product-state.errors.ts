import { PRODUCT_STATE_ERROR_MESSAGES } from '../constants/product-state.constants.js';
import { ProductStateErrorCode } from '../types/product-state-error-code.enum.js';

/** Thrown when a product state, or a proposed change, breaks a rule. */
export class InvalidProductStateError extends Error {
  constructor(readonly code: ProductStateErrorCode) {
    super(PRODUCT_STATE_ERROR_MESSAGES[code]);
    this.name = 'InvalidProductStateError';
  }
}
