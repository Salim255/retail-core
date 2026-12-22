import { StockState } from '../../../inventory-stock-state/types/stock-state.type.js';
import { ReservationRequest } from '../../types/reservation-request.type.js';
import { ReservationResult } from '../../types/reservation-result.type.js';

/**
 * Stock Reservation: holds available stock for a specific purpose without
 * removing it from physical stock. Reserved quantity increases; physical
 * quantity is unchanged. Reserved units can no longer be reserved or
 * removed by anyone else.
 */
export abstract class StockReservationService {
  /**
   * Holds `request.quantity` available units under `request.reservationId`.
   * @returns the new immutable state and the new ACTIVE reservation; the
   *   given state is never modified.
   * @throws InvalidReservationError if the request is invalid or there is
   *   not enough available stock.
   * @throws InvalidStockStateError if the given state is invalid.
   */
  abstract reserveStock(
    state: StockState,
    request: ReservationRequest,
  ): ReservationResult;
}
