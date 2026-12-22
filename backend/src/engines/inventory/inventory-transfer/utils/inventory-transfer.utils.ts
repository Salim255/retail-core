import { StockState } from '../../inventory-stock-state/types/stock-state.type.js';
import { TransferResult } from '../types/transfer-result.type.js';
import { deepFreeze } from '../../../../shared/utils/deep-freeze.utils.js';

/** True for strings with at least one non-whitespace character. */
export function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== '';
}

/** True for whole numbers from 1 up to the largest safe integer. */
export function isPositiveSafeInteger(value: unknown): value is number {
  return Number.isSafeInteger(value) && (value as number) > 0;
}

/** Builds the frozen result of a transfer from its two new states. */
export function buildTransferResult(
  transferId: string,
  quantity: number,
  source: StockState,
  destination: StockState,
): TransferResult {
  return deepFreeze({
    source,
    destination,
    transfer: {
      transferId,
      productId: source.productId,
      sourceLocationId: source.locationId,
      destinationLocationId: destination.locationId,
      quantity,
    },
  });
}
