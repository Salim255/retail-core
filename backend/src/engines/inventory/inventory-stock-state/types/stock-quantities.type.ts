/** The quantities of a stock state, used to create or transition one. */
export interface StockQuantities {
  /** All units physically present at the location. */
  readonly physicalQuantity: number;
  /** Units allocated for future consumption but still physically present. */
  readonly reservedQuantity: number;
}
