import { SALE_CHANGE_ERROR_MESSAGES } from '../constants/sale-manager.constants.js';
import { SaleChangeErrorCode } from '../types/sale-change-error-code.enum.js';

/** Thrown when a requested sale operation breaks a sale manager rule. */
export class InvalidSaleChangeError extends Error {
  constructor(readonly code: SaleChangeErrorCode) {
    super(SALE_CHANGE_ERROR_MESSAGES[code]);
    this.name = 'InvalidSaleChangeError';
  }
}
