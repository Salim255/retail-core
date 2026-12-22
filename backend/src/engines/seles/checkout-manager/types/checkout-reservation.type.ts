/**
 * A reference to the Inventory reservation that holds the stock of one
 * sale item for this checkout. It does not replace the Inventory
 * Reservation State; it says which reservation belongs to which line.
 */
export interface CheckoutReservation {
  readonly reservationId: string;
  readonly saleItemId: string;
  readonly productId: string;
  /** Always the checkout's location. */
  readonly locationId: string;
  /** Units reserved: the sale item's quantity. */
  readonly quantity: number;
}
