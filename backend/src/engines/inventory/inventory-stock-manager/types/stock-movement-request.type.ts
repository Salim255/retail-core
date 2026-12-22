import { StockChangeReason } from './stock-change-reason.enum.js';

/** A request to move a quantity of stock in or out. */
export interface StockMovementRequest {
  /** Units to move; a positive safe integer. */
  readonly quantity: number;
  readonly reason: StockChangeReason;
}
