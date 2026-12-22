import { SALE_LIFECYCLE_ERROR_MESSAGES } from '../constants/sale-lifecycle-manager.constants.js';
import { SaleLifecycleErrorCode } from '../types/sale-lifecycle-error-code.enum.js';

/** Thrown when a requested lifecycle change breaks a sale lifecycle rule. */
export class InvalidSaleLifecycleError extends Error {
  constructor(readonly code: SaleLifecycleErrorCode) {
    super(SALE_LIFECYCLE_ERROR_MESSAGES[code]);
    this.name = 'InvalidSaleLifecycleError';
  }
}
