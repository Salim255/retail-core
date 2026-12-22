import { STOCK_CHANGE_ERROR_MESSAGES } from '../constants/inventory-stock-manager.constants.js';
import { StockChangeErrorCode } from '../types/stock-change-error-code.enum.js';

/** Thrown when a requested stock change breaks a stock manager rule. */
export class InvalidStockChangeError extends Error {
  constructor(readonly code: StockChangeErrorCode) {
    super(STOCK_CHANGE_ERROR_MESSAGES[code]);
    this.name = 'InvalidStockChangeError';
  }
}
