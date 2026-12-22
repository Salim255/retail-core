import { StockChangeErrorCode } from '../types/stock-change-error-code.enum.js';
import { StockChangeReason } from '../types/stock-change-reason.enum.js';
import { StockChangeType } from '../types/stock-change-type.enum.js';
import { deepFreeze } from '../../../../shared/utils/deep-freeze.utils.js';

/** The reasons allowed for each type of stock change. */
export const STOCK_CHANGE_REASONS_BY_TYPE: Readonly<
  Record<StockChangeType, readonly StockChangeReason[]>
> = deepFreeze({
  [StockChangeType.INCOMING]: [
    StockChangeReason.PURCHASE_RECEIPT,
    StockChangeReason.CUSTOMER_RETURN,
  ],
  [StockChangeType.OUTGOING]: [
    StockChangeReason.SALE,
    StockChangeReason.DAMAGE,
    StockChangeReason.LOSS,
  ],
  [StockChangeType.ADJUSTMENT]: [StockChangeReason.INVENTORY_COUNT],
});

export const STOCK_CHANGE_ERROR_MESSAGES: Readonly<
  Record<StockChangeErrorCode, string>
> = Object.freeze({
  [StockChangeErrorCode.INVALID_REQUEST]:
    'Stock change request must be an object',
  [StockChangeErrorCode.INVALID_QUANTITY]:
    'Quantity must be a positive safe integer',
  [StockChangeErrorCode.INVALID_COUNTED_QUANTITY]:
    'Counted quantity must be a non-negative safe integer',
  [StockChangeErrorCode.REASON_NOT_ALLOWED]:
    'Reason is not allowed for this type of stock change',
  [StockChangeErrorCode.INSUFFICIENT_AVAILABLE_STOCK]:
    'Quantity exceeds the available (unreserved) stock',
  [StockChangeErrorCode.COUNT_BELOW_RESERVED]:
    'Counted quantity is below the reserved quantity; release reservations first',
  [StockChangeErrorCode.RESULTING_QUANTITY_TOO_LARGE]:
    'Resulting physical quantity exceeds the largest safe integer',
});
