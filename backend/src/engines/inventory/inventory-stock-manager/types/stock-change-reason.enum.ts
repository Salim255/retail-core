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
