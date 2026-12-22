import { SALE_ITEM_CHANGE_ERROR_MESSAGES } from '../constants/sale-item-manager.constants.js';
import { SaleItemChangeErrorCode } from '../types/sale-item-change-error-code.enum.js';

/** Thrown when a requested purchase line change breaks a sale item rule. */
export class InvalidSaleItemChangeError extends Error {
  constructor(readonly code: SaleItemChangeErrorCode) {
    super(SALE_ITEM_CHANGE_ERROR_MESSAGES[code]);
    this.name = 'InvalidSaleItemChangeError';
  }
}
