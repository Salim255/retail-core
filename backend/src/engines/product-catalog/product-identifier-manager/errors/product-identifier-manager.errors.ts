import { PRODUCT_IDENTIFIER_ERROR_MESSAGES } from '../constants/product-identifier-manager.constants.js';
import { ProductIdentifierErrorCode } from '../types/product-identifier-error-code.enum.js';

/** Thrown when a product identifier operation breaks a rule. */
export class InvalidProductIdentifierError extends Error {
  constructor(readonly code: ProductIdentifierErrorCode) {
    super(PRODUCT_IDENTIFIER_ERROR_MESSAGES[code]);
    this.name = 'InvalidProductIdentifierError';
  }
}
