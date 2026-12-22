import { RESERVATION_ERROR_MESSAGES } from '../constants/inventory-reservation.constants.js';
import { ReservationErrorCode } from '../types/reservation-error-code.enum.js';

/** Thrown when a reservation operation breaks a reservation rule. */
export class InvalidReservationError extends Error {
  constructor(readonly code: ReservationErrorCode) {
    super(RESERVATION_ERROR_MESSAGES[code]);
    this.name = 'InvalidReservationError';
  }
}
