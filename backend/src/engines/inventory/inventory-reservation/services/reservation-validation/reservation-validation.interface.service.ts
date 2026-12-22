import { StockState } from '../../../inventory-stock-state/types/stock-state.type.js';
import { Reservation } from '../../types/reservation.type.js';
import { ReservationRequest } from '../../types/reservation-request.type.js';

/**
 * Reservation Validation: checks reservation requests and existing
 * reservations before any stock is touched.
 *
 * Checks run in a fixed order: is an object -> reservation id -> quantity
 * -> status. Stock-dependent checks (matching stock, enough reserved stock)
 * are separate, because they need a validated stock state.
 */
export abstract class ReservationValidationService {
  /**
   * Validates a request to reserve stock.
   * @throws InvalidReservationError if the request, id or quantity is invalid.
   */
  abstract validateReservationRequest(request: ReservationRequest): void;

  /**
   * Validates that a reservation is well-formed and still ACTIVE.
   * @throws InvalidReservationError if it is malformed or not active.
   */
  abstract validateActiveReservation(reservation: Reservation): void;

  /**
   * Validates that a reservation belongs to the given (valid) stock state
   * and that the state really holds at least that much reserved stock.
   * @throws InvalidReservationError if it belongs elsewhere or exceeds the
   *   reserved quantity.
   */
  abstract validateReservationMatchesStock(
    reservation: Reservation,
    state: StockState,
  ): void;
}
