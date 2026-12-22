/** Lifecycle of a reservation. Only ACTIVE reservations hold stock. */
export enum ReservationStatus {
  /** Stock is held for this reservation. */
  ACTIVE = 'ACTIVE',
  /** Held stock was returned to available stock. */
  RELEASED = 'RELEASED',
  /** Held stock was consumed and left the location. */
  FULFILLED = 'FULFILLED',
}
