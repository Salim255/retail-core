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
