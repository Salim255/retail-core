import { StockChangeReason } from './stock-change-reason.enum.js';

/** A request to correct physical stock to a counted quantity. */
export interface StockCountRequest {
  /** Units actually counted; a non-negative safe integer. */
  readonly countedQuantity: number;
  readonly reason: StockChangeReason;
}
