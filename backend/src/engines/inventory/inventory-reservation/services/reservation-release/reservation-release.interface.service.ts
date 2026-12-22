import { StockState } from '../../../inventory-stock-state/types/inventory-stock-state.types.js';
import {
  Reservation,
  ReservationResult,
} from '../../types/inventory-reservation.types.js';

/**
 * Reservation Release: returns the stock held by a reservation to
 * available stock, e.g. when an order is cancelled or payment fails.
 * Reserved quantity decreases; physical quantity is unchanged.
 */
export abstract class ReservationReleaseService {
  /**
   * Releases a whole ACTIVE reservation.
   * @returns the new immutable state and the reservation marked RELEASED;
   *   neither input is modified.
   * @throws InvalidReservationError if the reservation is invalid, not
   *   active, belongs elsewhere or exceeds the reserved stock.
   * @throws InvalidStockStateError if the given state is invalid.
   */
  abstract releaseReservation(
    state: StockState,
    reservation: Reservation,
  ): ReservationResult;
}
