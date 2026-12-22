import { InvalidStockStateError } from '../errors/inventory-stock-state.errors.js';
import { StockStateErrorCode } from '../types/inventory-stock-state.types.js';

/** Rejects anything that is not a string with at least one visible character. */
export function assertNonEmptyIdentifier(
  value: unknown,
  errorCode: StockStateErrorCode,
): void {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new InvalidStockStateError(errorCode);
  }
}

/**
 * Rejects negative, fractional, unsafe, infinite and NaN quantities.
 * Values are never rounded or clamped.
 */
export function assertValidQuantity(
  value: unknown,
  errorCode: StockStateErrorCode,
): void {
  if (!Number.isSafeInteger(value) || (value as number) < 0) {
    throw new InvalidStockStateError(errorCode);
  }
}
