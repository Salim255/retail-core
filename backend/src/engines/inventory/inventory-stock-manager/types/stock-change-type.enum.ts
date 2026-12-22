/** How physical stock changes. */
export enum StockChangeType {
  /** Units arrive at the location; physical quantity increases. */
  INCOMING = 'INCOMING',
  /** Units leave the location; physical quantity decreases. */
  OUTGOING = 'OUTGOING',
  /** Physical quantity is corrected to what was actually counted. */
  ADJUSTMENT = 'ADJUSTMENT',
}
