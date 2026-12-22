import { SaleState } from '../../sale-state/types/sale-state.type.js';

/** The outcome of adding, updating or removing one purchase line. */
export interface SaleItemChangeResult {
  readonly state: SaleState;
  /** The purchase line that changed. */
  readonly saleItemId: string;
  readonly productId: string;
  /** Units before the change; 0 if the line is new. */
  readonly previousQuantity: number;
  /** Units after the change; 0 if the line was removed. */
  readonly quantity: number;
}
