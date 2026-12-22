import { StockState } from '../../../inventory-stock-state/types/stock-state.type.js';
import { Reservation } from '../../types/reservation.type.js';
import { ReservationResult } from '../../types/reservation-result.type.js';

/**
 * Reservation Fulfillment: consumes the stock held by a reservation, e.g.
 * when a paid order ships. Reserved and physical quantity both decrease by
 * the reservation quantity, so available quantity is unchanged.
 */
export abstract class ReservationFulfillmentService {
  /**
   * Fulfils a whole ACTIVE reservation.
   * @returns the new immutable state and the reservation marked FULFILLED;
   *   neither input is modified.
   * @throws InvalidReservationError if the reservation is invalid, not
   *   active, belongs elsewhere or exceeds the reserved stock.
   * @throws InvalidStockStateError if the given state is invalid.
   */
  abstract fulfillReservation(
    state: StockState,
    reservation: Reservation,
  ): ReservationResult;
}
