import { CheckoutReservation } from './checkout-reservation.type.js';
import { CheckoutStatus } from './checkout-status.type.js';

/**
 * One checkout attempt: the link between a locked sale, the amount it
 * requires and the inventory reservations made for it. A sale may have
 * several attempts over its lifetime, but at most one PREPARED.
 */
export interface CheckoutState {
  /** Identity of this attempt; permanent. */
  readonly checkoutId: string;
  /** The sale being checked out; permanent. */
  readonly saleId: string;
  /** Where the sale and its reservations are; permanent. */
  readonly locationId: string;
  /** The sale's ISO 4217 currency; permanent. */
  readonly currency: string;
  /**
   * The amount payable in minor units (cents): 1210 = EUR 12.10. Fixed
   * when the checkout is prepared; permanent.
   */
  readonly requiredAmount: number;
  readonly status: CheckoutStatus;
  /** One per sale item, in line order; permanent. */
  readonly reservations: readonly CheckoutReservation[];
}
