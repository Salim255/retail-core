import { CheckoutState } from '../../types/checkout-state.type.js';
import { ProposedCheckoutState } from '../../types/proposed-checkout-state.type.js';

/**
 * Checkout State Transition: the only way to move a checkout attempt to a
 * new state. It guarantees the result is valid and the change is allowed.
 *
 * Transition rules:
 * - CS-01..03 checkoutId, saleId and locationId never change (always
 *   kept from the current state)
 * - the currency never changes
 * - CS-12 the required amount and the reservation references never change
 * - CS-13 status follows ALLOWED_CHECKOUT_STATUS_TRANSITIONS: PREPARED ->
 *   COMPLETED, ABANDONED or CANCELLED; those three are terminal
 *
 * Internal to the Checkout Manager: used by the operations that close a
 * checkout (complete, abandon, cancel).
 */
export abstract class CheckoutStateTransitionService {
  /**
   * Validates the current state, then returns the proposed one as a new,
   * immutable state.
   * @throws InvalidCheckoutStateError naming the first violated rule.
   */
  abstract transitionCheckoutState(
    current: CheckoutState,
    proposed: ProposedCheckoutState,
  ): CheckoutState;
}
