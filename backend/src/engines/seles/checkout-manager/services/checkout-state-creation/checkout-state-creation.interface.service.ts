import { CheckoutState } from '../../types/checkout-state.type.js';
import { NewCheckoutDefinition } from '../../types/new-checkout-definition.type.js';

/**
 * Checkout State Creation: records a new checkout attempt. Every attempt
 * starts PREPARED, with its required amount and reservation references
 * fixed from then on.
 */
export abstract class CheckoutStateCreationService {
  /**
   * @returns a new, deeply frozen PREPARED checkout state; the definition
   *   is never modified.
   * @throws InvalidCheckoutStateError naming the first violated rule.
   */
  abstract createCheckoutState(
    definition: NewCheckoutDefinition,
  ): CheckoutState;
}
