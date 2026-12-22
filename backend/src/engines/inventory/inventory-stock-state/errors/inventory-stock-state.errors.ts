import { STOCK_STATE_ERROR_MESSAGES } from '../constants/inventory-stock-state.constants.js';
import { StockStateErrorCode } from '../types/stock-state-error-code.enum.js';

/** Thrown when a stock state, or a proposed one, violates an invariant. */
export class InvalidStockStateError extends Error {
  constructor(readonly code: StockStateErrorCode) {
    super(STOCK_STATE_ERROR_MESSAGES[code]);
    this.name = 'InvalidStockStateError';
  }
}
