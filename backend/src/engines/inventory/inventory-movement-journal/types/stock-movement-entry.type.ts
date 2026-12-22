import { StockChangeType } from '../../inventory-stock-manager/types/stock-change-type.enum.js';
import { StockMovementReason } from './stock-movement-reason.type.js';

/** One recorded physical stock change and the reason behind it. */
export interface StockMovementEntry {
  /** Position in the journal, starting at 1, with no gaps. */
  readonly sequenceNumber: number;
  readonly type: StockChangeType;
  readonly reason: StockMovementReason;
  /** Signed change: positive in, negative out, zero for a confirmed count. */
  readonly quantityDelta: number;
  readonly physicalQuantityBefore: number;
  readonly physicalQuantityAfter: number;
  /** What the movement relates to, e.g. a reservation id; null if none. */
  readonly reference: string | null;
}
