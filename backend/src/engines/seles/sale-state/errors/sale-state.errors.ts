import { SALE_STATE_ERROR_MESSAGES } from '../constants/sale-state.constants.js';
import { SaleStateErrorCode } from '../types/sale-state-error-code.enum.js';

/** Thrown when a sale state, or a proposed change, breaks a rule. */
export class InvalidSaleStateError extends Error {
  constructor(readonly code: SaleStateErrorCode) {
    super(SALE_STATE_ERROR_MESSAGES[code]);
    this.name = 'InvalidSaleStateError';
  }
}
