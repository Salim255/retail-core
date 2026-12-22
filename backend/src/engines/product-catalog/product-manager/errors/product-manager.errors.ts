import { PRODUCT_CHANGE_ERROR_MESSAGES } from '../constants/product-manager.constants.js';
import { ProductChangeErrorCode } from '../types/product-change-error-code.enum.js';

/** Thrown when a requested product change breaks a product manager rule. */
export class InvalidProductChangeError extends Error {
  constructor(readonly code: ProductChangeErrorCode) {
    super(PRODUCT_CHANGE_ERROR_MESSAGES[code]);
    this.name = 'InvalidProductChangeError';
  }
}
