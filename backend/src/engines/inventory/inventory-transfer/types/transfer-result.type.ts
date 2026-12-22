import { StockState } from '../../inventory-stock-state/types/stock-state.type.js';
import { StockTransfer } from './stock-transfer.type.js';

/** The outcome of a transfer: both new stock states and what moved. */
export interface TransferResult {
  readonly source: StockState;
  readonly destination: StockState;
  readonly transfer: StockTransfer;
}
