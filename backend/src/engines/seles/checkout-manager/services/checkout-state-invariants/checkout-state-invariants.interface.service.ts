import { CheckoutState } from '../../types/checkout-state.type.js';

/**
 * Checkout State Invariants: the single place where the structural rules
 * of a checkout attempt are enforced (CS-01 to CS-11). CS-12 and CS-13
 * concern changes and are enforced by Checkout State Transition.
 *
 * Structure:
 * - CS-01 checkoutId is a non-blank string
 * - CS-02 saleId is a non-blank string
 * - CS-03 locationId is a non-blank string
 * - CS-05 currency is a 3-letter ISO 4217 code (as everywhere in Sales)
 * - CS-04 requiredAmount is a non-negative safe integer of minor units
 * - CS-06 status is PREPARED, COMPLETED, ABANDONED or CANCELLED
 * - CS-07 reservations is a non-empty list
 *
 * Reservation references, each in order:
 * - an object with a non-blank reservationId, saleItemId and productId
 * - CS-10 quantity is a positive safe integer
 * - CS-11 locationId is the checkout's location
 * - CS-08 reservation ids are unique within the checkout
 * - CS-09 each sale item has exactly one reference
 *
 * Matching the references to the sale's actual items and to the actual
 * Inventory reservations is the Checkout Manager's job.
 */
export abstract class CheckoutStateInvariantsService {
  /**
   * Verifies every invariant, in the order listed.
   * @throws InvalidCheckoutStateError naming the first violated rule.
   */
  abstract validateCheckoutState(state: CheckoutState): void;
}
