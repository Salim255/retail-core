import { Reservation } from '../../../inventory/inventory-reservation/types/reservation.type.js';
import { StockState } from '../../../inventory/inventory-stock-state/types/stock-state.type.js';

/**
 * The checkout's reservations once settled (fulfilled or released): one
 * entry per checkout reservation, in its order.
 */
export interface CheckoutStockSettlement {
  /** The stock states after settlement. */
  readonly stocks: readonly StockState[];
  /** The reservations, now FULFILLED or RELEASED. */
  readonly reservations: readonly Reservation[];
}
