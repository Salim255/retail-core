import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleStatus } from '../../../sale-state/types/sale-status.type.js';

/**
 * Validate Transition Eligibility: answers whether the state machine
 * permits moving the sale to a status, without changing anything.
 *
 * Actors: the till UI, to show only the actions available now (e.g. hide
 * "Complete" on an OPEN sale).
 *
 * A true answer means the transition is structurally eligible (a ✓ in
 * SALE_LIFECYCLE_TRANSITIONS). The operation may still demand more:
 * checkout of an empty sale is eligible here, yet markSalePendingPayment
 * rejects it. Repeating the current status and leaving a terminal status
 * answer false.
 */
export abstract class SaleLifecycleEligibilityService {
  /**
   * @throws InvalidSaleStateError if the state is invalid.
   * @throws InvalidSaleLifecycleError if the target is not a sale status.
   */
  abstract canTransitionTo(
    currentState: SaleState,
    targetStatus: SaleStatus,
  ): boolean;
}
