import { ReservationErrorCode } from '../types/reservation-error-code.enum.js';

export const RESERVATION_ERROR_MESSAGES: Readonly<
  Record<ReservationErrorCode, string>
> = Object.freeze({
  [ReservationErrorCode.INVALID_REQUEST]:
    'Reservation request must be an object',
  [ReservationErrorCode.INVALID_RESERVATION]: 'Reservation must be an object',
  [ReservationErrorCode.INVALID_RESERVATION_ID]:
    'Reservation id must be a non-empty, non-whitespace string',
  [ReservationErrorCode.INVALID_QUANTITY]:
    'Reservation quantity must be a positive safe integer',
  [ReservationErrorCode.RESERVATION_NOT_ACTIVE]:
    'Reservation is not active; it was already released or fulfilled',
  [ReservationErrorCode.RESERVATION_STOCK_MISMATCH]:
    'Reservation belongs to a different product or location',
  [ReservationErrorCode.RESERVATION_EXCEEDS_RESERVED_STOCK]:
    'Reservation quantity exceeds the reserved quantity of the stock',
  [ReservationErrorCode.INSUFFICIENT_AVAILABLE_STOCK]:
    'Quantity exceeds the available (unreserved) stock',
});
