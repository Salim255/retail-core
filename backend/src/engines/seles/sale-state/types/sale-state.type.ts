import { SaleItemState } from './sale-item-state.type.js';
import { SaleStatus } from './sale-status.type.js';

/** Everything the system currently knows about one customer purchase. */
export interface SaleState {
  /** Permanent identity of the sale. */
  readonly saleId: string;
  /** Where the sale takes place (store, till); permanent. */
  readonly locationId: string;
  /** The cashier who handles the sale; permanent. */
  readonly cashierId: string;
  /** ISO 4217 code shared by every price in the sale; permanent. */
  readonly currency: string;
  /**
   * The registered customer the sale is associated with, or null for an
   * anonymous purchase; may change only while the sale is OPEN.
   */
  readonly customerId: string | null;
  readonly status: SaleStatus;
  /** At most one item per product, in the order they were added. */
  readonly items: readonly SaleItemState[];
}
