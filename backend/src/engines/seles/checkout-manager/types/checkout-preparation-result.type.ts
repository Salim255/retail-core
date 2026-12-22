import { Reservation } from '../../../inventory/inventory-reservation/types/reservation.type.js';
import { StockState } from '../../../inventory/inventory-stock-state/types/stock-state.type.js';
import { SaleState } from '../../sale-state/types/sale-state.type.js';
import { CheckoutState } from './checkout-state.type.js';

/**
 * Everything a prepared checkout changed. The caller persists all of it
 * together: the locked sale, the new checkout, and the stock states and
 * reservations of each sale item (in line order).
 */
export interface CheckoutPreparationResult {
  /** The sale, now PENDING_PAYMENT. */
  readonly sale: SaleState;
  /** The new PREPARED checkout. */
  readonly checkout: CheckoutState;
  readonly stocks: readonly StockState[];
  readonly reservations: readonly Reservation[];
}
