import { StockState } from '../../inventory-stock-state/types/inventory-stock-state.types.js';
import {
  StockChangeReason,
  StockChangeResult,
  StockChangeType,
} from '../types/inventory-stock-manager.types.js';

/** Builds the frozen result describing a change from `before` to `after`. */
export function buildStockChangeResult(
  type: StockChangeType,
  reason: StockChangeReason,
  before: StockState,
  after: StockState,
): StockChangeResult {
  return Object.freeze({
    state: after,
    change: Object.freeze({
      type,
      reason,
      quantityDelta: after.physicalQuantity - before.physicalQuantity,
      physicalQuantityBefore: before.physicalQuantity,
      physicalQuantityAfter: after.physicalQuantity,
    }),
  });
}
