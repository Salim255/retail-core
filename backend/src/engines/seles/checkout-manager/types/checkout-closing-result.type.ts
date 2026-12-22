import { Reservation } from '../../../inventory/inventory-reservation/types/reservation.type.js';
import { StockState } from '../../../inventory/inventory-stock-state/types/stock-state.type.js';
import { SaleState } from '../../sale-state/types/sale-state.type.js';
import { CheckoutState } from './checkout-state.type.js';

/**
 * Everything closing a checkout changed (completion, abandonment or
 * cancellation). The caller persists all of it together.
 */
export interface CheckoutClosingResult {
  /** The sale: COMPLETED, OPEN again, or CANCELLED. */
  readonly sale: SaleState;
  /** The checkout: COMPLETED, ABANDONED or CANCELLED. */
  readonly checkout: CheckoutState;
  /** The stock states after settlement, in reservation order. */
  readonly stocks: readonly StockState[];
  /** The reservations: FULFILLED, or RELEASED. */
  readonly reservations: readonly Reservation[];
}
