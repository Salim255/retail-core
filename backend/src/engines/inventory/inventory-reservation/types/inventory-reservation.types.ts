import {
  StockIdentity,
  StockState,
} from '../../inventory-stock-state/types/inventory-stock-state.types.js';

/** Lifecycle of a reservation. Only ACTIVE reservations hold stock. */
export enum ReservationStatus {
  /** Stock is held for this reservation. */
  ACTIVE = 'ACTIVE',
  /** Held stock was returned to available stock. */
  RELEASED = 'RELEASED',
  /** Held stock was consumed and left the location. */
  FULFILLED = 'FULFILLED',
}

/** A request to hold available stock for a specific purpose. */
export interface ReservationRequest {
  /** Caller-supplied id of the purpose, e.g. an order id. */
  readonly reservationId: string;
  /** Units to hold; a positive safe integer. */
  readonly quantity: number;
}

/**
 * Stock held for one purpose at one stock position. Release and fulfil
 * act on a whole reservation, so one purpose can never consume or free
 * stock held for another.
 */
export interface Reservation extends StockIdentity {
  readonly reservationId: string;
  /** Units held (or, once closed, the units that were held). */
  readonly quantity: number;
  readonly status: ReservationStatus;
}

/** The outcome of a reservation operation: new stock state and reservation. */
export interface ReservationResult {
  readonly state: StockState;
  readonly reservation: Reservation;
}

/** Identifies which reservation rule was violated. */
export enum ReservationErrorCode {
  INVALID_REQUEST = 'INVALID_REQUEST',
  INVALID_RESERVATION = 'INVALID_RESERVATION',
  INVALID_RESERVATION_ID = 'INVALID_RESERVATION_ID',
  INVALID_QUANTITY = 'INVALID_QUANTITY',
  RESERVATION_NOT_ACTIVE = 'RESERVATION_NOT_ACTIVE',
  RESERVATION_STOCK_MISMATCH = 'RESERVATION_STOCK_MISMATCH',
  RESERVATION_EXCEEDS_RESERVED_STOCK = 'RESERVATION_EXCEEDS_RESERVED_STOCK',
  INSUFFICIENT_AVAILABLE_STOCK = 'INSUFFICIENT_AVAILABLE_STOCK',
}
