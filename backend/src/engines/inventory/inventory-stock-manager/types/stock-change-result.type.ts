import { StockState } from '../../inventory-stock-state/types/stock-state.type.js';
import { StockChange } from './stock-change.type.js';

/** The outcome of a stock change: the new state and what changed. */
export interface StockChangeResult {
  readonly state: StockState;
  readonly change: StockChange;
}
