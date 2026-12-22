import { ProposedSaleState } from '../../types/proposed-sale-state.type.js';
import { SaleState } from '../../types/sale-state.type.js';

/**
 * Sale State Transition: the only way to move a sale to a new state. It
 * guarantees the result is valid and the change itself is allowed.
 *
 * Transition rules:
 * - saleId, locationId and cashierId never change (always kept from the
 *   current state)
 * - the currency never changes
 * - the customer association changes only while the sale is OPEN
 * - status follows ALLOWED_SALE_STATUS_TRANSITIONS: OPEN -> PENDING_PAYMENT
 *   or CANCELLED; PENDING_PAYMENT -> OPEN, COMPLETED or CANCELLED;
 *   COMPLETED and CANCELLED are final
 * - items change only while the sale is OPEN
 *
 * Internal to the sales engine: used by the sale operation components,
 * which decide what changes and why.
 */
export abstract class SaleStateTransitionService {
  /**
   * Validates the current state, then returns the proposed one as a new,
   * immutable state.
   * @throws InvalidSaleStateError naming the first violated rule.
   */
  abstract transitionSaleState(
    current: SaleState,
    proposed: ProposedSaleState,
  ): SaleState;
}
