/**
 * Identifies one stock state: which product at which inventory location.
 * The same product at two locations has two independent stock states.
 */
export interface StockIdentity {
  readonly productId: string;
  readonly locationId: string;
}

/** The quantities of a stock state, used to create or transition one. */
export interface StockQuantities {
  /** All units physically present at the location. */
  readonly physicalQuantity: number;
  /** Units allocated for future consumption but still physically present. */
  readonly reservedQuantity: number;
}

/**
 * The current inventory state of one product at one location.
 * Available quantity and status are derived from it, never stored.
 */
export interface StockState extends StockIdentity, StockQuantities {}

/** Classification derived from a stock state's quantities. */
export enum StockStatus {
  /** Physical quantity is zero. */
  EMPTY = 'EMPTY',
  /** Physical quantity is positive and nothing is reserved. */
  AVAILABLE = 'AVAILABLE',
  /** Some, but not all, physical units are reserved. */
  PARTIALLY_RESERVED = 'PARTIALLY_RESERVED',
  /** Physical quantity is positive and every unit is reserved. */
  FULLY_RESERVED = 'FULLY_RESERVED',
}

/** Identifies which stock state invariant was violated. */
export enum StockStateErrorCode {
  INVALID_STOCK_STATE = 'INVALID_STOCK_STATE',
  INVALID_PRODUCT_ID = 'INVALID_PRODUCT_ID',
  INVALID_LOCATION_ID = 'INVALID_LOCATION_ID',
  INVALID_PHYSICAL_QUANTITY = 'INVALID_PHYSICAL_QUANTITY',
  INVALID_RESERVED_QUANTITY = 'INVALID_RESERVED_QUANTITY',
  RESERVED_EXCEEDS_PHYSICAL = 'RESERVED_EXCEEDS_PHYSICAL',
}
