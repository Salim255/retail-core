import { StockChangeReason } from './stock-change-reason.enum.js';
import { StockChangeType } from './stock-change-type.enum.js';

/** Describes how and why physical stock changed. */
export interface StockChange {
  readonly type: StockChangeType;
  readonly reason: StockChangeReason;
  /** Signed change: positive in, negative out, zero if nothing changed. */
  readonly quantityDelta: number;
  readonly physicalQuantityBefore: number;
  readonly physicalQuantityAfter: number;
}
