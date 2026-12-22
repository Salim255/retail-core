import { Reservation } from '../../../inventory/inventory-reservation/types/reservation.type.js';
import { StockState } from '../../../inventory/inventory-stock-state/types/stock-state.type.js';

/** Stock reserved for a sale: one entry per sale item, in line order. */
export interface CheckoutStockAllocation {
  /** The stock states after reservation. */
  readonly stocks: readonly StockState[];
  /** The new ACTIVE Inventory reservations. */
  readonly reservations: readonly Reservation[];
}
