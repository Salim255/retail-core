import { StockState } from '../../inventory-stock-state/types/stock-state.type.js';
import { StockChangeReason } from '../types/stock-change-reason.enum.js';
import { StockChangeResult } from '../types/stock-change-result.type.js';
import { StockChangeType } from '../types/stock-change-type.enum.js';
import { deepFreeze } from '../../../../shared/utils/deep-freeze.utils.js';

/** Builds the frozen result describing a change from `before` to `after`. */
export function buildStockChangeResult(
  type: StockChangeType,
  reason: StockChangeReason,
  before: StockState,
  after: StockState,
): StockChangeResult {
  return deepFreeze({
    state: after,
    change: {
      type,
      reason,
      quantityDelta: after.physicalQuantity - before.physicalQuantity,
      physicalQuantityBefore: before.physicalQuantity,
      physicalQuantityAfter: after.physicalQuantity,
    },
  });
}
