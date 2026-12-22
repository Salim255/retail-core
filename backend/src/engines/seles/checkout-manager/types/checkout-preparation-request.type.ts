import { CheckoutReservationAssignment } from './checkout-reservation-assignment.type.js';

/**
 * A request to prepare a sale for payment. Ids are supplied by the caller
 * (like sale and reservation ids elsewhere): one checkout id, and one
 * reservation id per sale item.
 */
export interface CheckoutPreparationRequest {
  readonly checkoutId: string;
  /** Exactly one entry per sale item. */
  readonly reservations: readonly CheckoutReservationAssignment[];
}
