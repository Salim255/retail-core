import { StockState } from '../../inventory-stock-state/types/inventory-stock-state.types.js';

/** How physical stock changes. */
export enum StockChangeType {
  /** Units arrive at the location; physical quantity increases. */
  INCOMING = 'INCOMING',
  /** Units leave the location; physical quantity decreases. */
  OUTGOING = 'OUTGOING',
  /** Physical quantity is corrected to what was actually counted. */
  ADJUSTMENT = 'ADJUSTMENT',
}

/**
 * Why physical stock changes. Each reason belongs to exactly one
 * StockChangeType (see STOCK_CHANGE_REASONS_BY_TYPE).
 */
export enum StockChangeReason {
  /** INCOMING: goods received from a supplier. */
  PURCHASE_RECEIPT = 'PURCHASE_RECEIPT',
  /** INCOMING: goods returned by a customer. */
  CUSTOMER_RETURN = 'CUSTOMER_RETURN',
  /** OUTGOING: goods sold directly from available stock. */
  SALE = 'SALE',
  /** OUTGOING: goods damaged and no longer sellable. */
  DAMAGE = 'DAMAGE',
  /** OUTGOING: goods lost or stolen. */
  LOSS = 'LOSS',
  /** ADJUSTMENT: physical count differs from the recorded quantity. */
  INVENTORY_COUNT = 'INVENTORY_COUNT',
}

/** A request to move a quantity of stock in or out. */
export interface StockMovementRequest {
  /** Units to move; a positive safe integer. */
  readonly quantity: number;
  readonly reason: StockChangeReason;
}

/** A request to correct physical stock to a counted quantity. */
export interface StockCountRequest {
  /** Units actually counted; a non-negative safe integer. */
  readonly countedQuantity: number;
  readonly reason: StockChangeReason;
}

/** Describes how and why physical stock changed. */
export interface StockChange {
  readonly type: StockChangeType;
  readonly reason: StockChangeReason;
  /** Signed change: positive in, negative out, zero if nothing changed. */
  readonly quantityDelta: number;
  readonly physicalQuantityBefore: number;
  readonly physicalQuantityAfter: number;
}

/** The outcome of a stock change: the new state and what changed. */
export interface StockChangeResult {
  readonly state: StockState;
  readonly change: StockChange;
}

/** Identifies which stock change rule was violated. */
export enum StockChangeErrorCode {
  INVALID_REQUEST = 'INVALID_REQUEST',
  INVALID_QUANTITY = 'INVALID_QUANTITY',
  INVALID_COUNTED_QUANTITY = 'INVALID_COUNTED_QUANTITY',
  REASON_NOT_ALLOWED = 'REASON_NOT_ALLOWED',
  INSUFFICIENT_AVAILABLE_STOCK = 'INSUFFICIENT_AVAILABLE_STOCK',
  COUNT_BELOW_RESERVED = 'COUNT_BELOW_RESERVED',
  RESULTING_QUANTITY_TOO_LARGE = 'RESULTING_QUANTITY_TOO_LARGE',
}
