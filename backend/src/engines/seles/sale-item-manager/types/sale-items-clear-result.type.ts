import { SaleItemState } from '../../sale-state/types/sale-item-state.type.js';
import { SaleState } from '../../sale-state/types/sale-state.type.js';

/** The outcome of clearing a sale: the emptied sale and what was removed. */
export interface SaleItemsClearResult {
  readonly state: SaleState;
  /** Every purchase line the sale held before clearing, in order. */
  readonly removedItems: readonly SaleItemState[];
}
