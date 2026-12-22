import { CheckoutReservation } from './checkout-reservation.type.js';

/** What is needed to record a new PREPARED checkout. */
export interface NewCheckoutDefinition {
  readonly checkoutId: string;
  readonly saleId: string;
  readonly locationId: string;
  readonly currency: string;
  /** In minor units (cents). */
  readonly requiredAmount: number;
  readonly reservations: readonly CheckoutReservation[];
}
