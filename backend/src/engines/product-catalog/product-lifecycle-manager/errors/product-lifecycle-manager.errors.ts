import { PRODUCT_LIFECYCLE_ERROR_MESSAGES } from '../constants/product-lifecycle-manager.constants.js';
import { ProductLifecycleErrorCode } from '../types/product-lifecycle-error-code.enum.js';

/** Thrown when a lifecycle step breaks a rule. */
export class InvalidProductLifecycleError extends Error {
  constructor(readonly code: ProductLifecycleErrorCode) {
    super(PRODUCT_LIFECYCLE_ERROR_MESSAGES[code]);
    this.name = 'InvalidProductLifecycleError';
  }
}
