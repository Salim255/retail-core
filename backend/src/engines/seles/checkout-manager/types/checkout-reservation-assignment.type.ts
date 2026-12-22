/** The caller-supplied reservation id to use for one sale item. */
export interface CheckoutReservationAssignment {
  readonly saleItemId: string;
  readonly reservationId: string;
}
