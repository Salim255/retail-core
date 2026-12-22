/** Reasons for physical changes that come from reservations. */
export enum ReservationMovementReason {
  /** Reserved stock was consumed and left the location. */
  RESERVATION_FULFILLMENT = 'RESERVATION_FULFILLMENT',
}
