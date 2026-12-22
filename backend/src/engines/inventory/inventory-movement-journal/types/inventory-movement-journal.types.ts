import { StockIdentity } from '../../inventory-stock-state/types/inventory-stock-state.types.js';
import {
  StockChangeReason,
  StockChangeType,
} from '../../inventory-stock-manager/types/inventory-stock-manager.types.js';

/** Reasons for physical changes that come from reservations. */
export enum ReservationMovementReason {
  /** Reserved stock was consumed and left the location. */
  RESERVATION_FULFILLMENT = 'RESERVATION_FULFILLMENT',
}

/** Every business reason a physical stock movement can have. */
export type StockMovementReason = StockChangeReason | ReservationMovementReason;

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

/**
 * The physical stock history of one product at one location: an opening
 * quantity followed by every recorded movement, in order. Each entry
 * starts where the previous one ended, so the entries always explain how
 * the opening quantity became the current one.
 */
export interface StockMovementJournal extends StockIdentity {
  readonly openingPhysicalQuantity: number;
  readonly entries: readonly StockMovementEntry[];
}

/** An entry before it is given its sequence number. */
export type StockMovementEntryInput = Omit<
  StockMovementEntry,
  'sequenceNumber'
>;

/** Identifies which journal rule was violated. */
export enum MovementJournalErrorCode {
  INVALID_JOURNAL = 'INVALID_JOURNAL',
  INVALID_PRODUCT_ID = 'INVALID_PRODUCT_ID',
  INVALID_LOCATION_ID = 'INVALID_LOCATION_ID',
  INVALID_OPENING_QUANTITY = 'INVALID_OPENING_QUANTITY',
  BROKEN_MOVEMENT_CHAIN = 'BROKEN_MOVEMENT_CHAIN',
  INVALID_MOVEMENT = 'INVALID_MOVEMENT',
  INCONSISTENT_MOVEMENT = 'INCONSISTENT_MOVEMENT',
  NOT_A_FULFILLMENT = 'NOT_A_FULFILLMENT',
  MOVEMENT_STOCK_MISMATCH = 'MOVEMENT_STOCK_MISMATCH',
  MOVEMENT_OUT_OF_SEQUENCE = 'MOVEMENT_OUT_OF_SEQUENCE',
}
