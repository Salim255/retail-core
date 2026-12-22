import { TransferErrorCode } from '../types/inventory-transfer.types.js';

export const TRANSFER_ERROR_MESSAGES: Readonly<
  Record<TransferErrorCode, string>
> = Object.freeze({
  [TransferErrorCode.INVALID_REQUEST]: 'Transfer request must be an object',
  [TransferErrorCode.INVALID_TRANSFER_ID]:
    'Transfer id must be a non-empty, non-whitespace string',
  [TransferErrorCode.INVALID_QUANTITY]:
    'Transfer quantity must be a positive safe integer',
  [TransferErrorCode.PRODUCT_MISMATCH]:
    'Source and destination must hold the same product',
  [TransferErrorCode.SAME_LOCATION]:
    'Source and destination must be different locations',
  [TransferErrorCode.INSUFFICIENT_AVAILABLE_STOCK]:
    'Quantity exceeds the available (unreserved) stock at the source',
  [TransferErrorCode.RESULTING_QUANTITY_TOO_LARGE]:
    'Destination physical quantity would exceed the largest safe integer',
});
