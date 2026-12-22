import { StockState } from '../../inventory-stock-state/types/inventory-stock-state.types.js';
import { TransferResult } from '../types/inventory-transfer.types.js';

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
  return Object.freeze({
    source,
    destination,
    transfer: Object.freeze({
      transferId,
      productId: source.productId,
      sourceLocationId: source.locationId,
      destinationLocationId: destination.locationId,
      quantity,
    }),
  });
}
