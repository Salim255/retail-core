import { SaleItemState } from './sale-item-state.type.js';

/** A item with its derived total. */
export interface SaleItemTotal extends SaleItemState {
  /** quantity x unitPrice, exact to the cent. */
  readonly itemTotal: number;
}
