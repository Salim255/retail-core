/** A request to hold available stock for a specific purpose. */
export interface ReservationRequest {
  /** Caller-supplied id of the purpose, e.g. an order id. */
  readonly reservationId: string;
  /** Units to hold; a positive safe integer. */
  readonly quantity: number;
}
