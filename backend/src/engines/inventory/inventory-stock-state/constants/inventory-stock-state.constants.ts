import { StockQuantities } from '../types/stock-quantities.type.js';
import { StockStateErrorCode } from '../types/stock-state-error-code.enum.js';

/** Quantities of a stock state with nothing on hand and nothing reserved. */
export const EMPTY_STOCK_QUANTITIES: StockQuantities = Object.freeze({
  physicalQuantity: 0,
  reservedQuantity: 0,
});

export const STOCK_STATE_ERROR_MESSAGES: Readonly<
  Record<StockStateErrorCode, string>
> = Object.freeze({
  [StockStateErrorCode.INVALID_STOCK_STATE]: 'Stock state must be an object',
  [StockStateErrorCode.INVALID_PRODUCT_ID]:
    'Product id must be a non-empty, non-whitespace string',
  [StockStateErrorCode.INVALID_LOCATION_ID]:
    'Location id must be a non-empty, non-whitespace string',
  [StockStateErrorCode.INVALID_PHYSICAL_QUANTITY]:
    'Physical quantity must be a non-negative safe integer',
  [StockStateErrorCode.INVALID_RESERVED_QUANTITY]:
    'Reserved quantity must be a non-negative safe integer',
  [StockStateErrorCode.RESERVED_EXCEEDS_PHYSICAL]:
    'Reserved quantity must not exceed physical quantity',
});
