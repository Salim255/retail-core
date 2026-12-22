import { SaleState } from '../../sale-state/types/sale-state.type.js';
import { SaleStatus } from '../../sale-state/types/sale-status.type.js';
import { CancelSaleCommand } from '../types/cancel-sale-command.type.js';
import { CompleteSaleCommand } from '../types/complete-sale-command.type.js';
import { MarkSalePendingPaymentCommand } from '../types/mark-sale-pending-payment-command.type.js';
import { ReopenSaleCommand } from '../types/reopen-sale-command.type.js';

/**
 * Sale Lifecycle Manager: the guardian of a sale's lifecycle. It controls
 * how a sale progresses through its business states, from creation to
 * completion or cancellation, and decides whether a requested status
 * change is permitted. It never processes payments or modifies inventory.
 *
 * Statuses (defined by Sale State):
 * - OPEN             The purchase is being prepared; products, quantities
 *                    and the customer can change.
 * - PENDING_PAYMENT  The purchase is ready for payment; products,
 *                    quantities, prices and the customer are locked.
 * - COMPLETED        The purchase is finalized; a permanent record.
 * - CANCELLED        The purchase is permanently abandoned.
 *
 *   OPEN --markSalePendingPayment--> PENDING_PAYMENT --completeSale--> COMPLETED
 *     ^------------reopenSale--------------/
 *   OPEN | PENDING_PAYMENT --cancelSale--> CANCELLED
 *
 * COMPLETED and CANCELLED are terminal. Repeating the current status is
 * rejected (strict policy). The full matrix is SALE_LIFECYCLE_TRANSITIONS.
 *
 * This is the public contract. Its work is split across focused
 * sub-services, one folder each:
 * - sale-lifecycle-invariants       every lifecycle rule, one method each
 * - sale-lifecycle-transition       shared mechanics of a step (internal)
 * - sale-lifecycle-pending-payment  OPEN -> PENDING_PAYMENT, with items
 * - sale-lifecycle-reopening        PENDING_PAYMENT -> OPEN
 * - sale-lifecycle-completion       PENDING_PAYMENT -> COMPLETED
 * - sale-lifecycle-cancellation     OPEN | PENDING_PAYMENT -> CANCELLED
 * - sale-lifecycle-eligibility      is a transition permitted now
 *
 * Only the status changes; every operation returns the new immutable
 * state. Every operation is synchronous, deterministic and
 * framework-independent.
 */
export abstract class SaleLifecycleManagerService {
  /** @see SaleLifecyclePendingPaymentService.markSalePendingPayment */
  abstract markSalePendingPayment(
    currentState: SaleState,
    command: MarkSalePendingPaymentCommand,
  ): SaleState;

  /** @see SaleLifecycleReopeningService.reopenSale */
  abstract reopenSale(
    currentState: SaleState,
    command: ReopenSaleCommand,
  ): SaleState;

  /** @see SaleLifecycleCompletionService.completeSale */
  abstract completeSale(
    currentState: SaleState,
    command: CompleteSaleCommand,
  ): SaleState;

  /** @see SaleLifecycleCancellationService.cancelSale */
  abstract cancelSale(
    currentState: SaleState,
    command: CancelSaleCommand,
  ): SaleState;

  /** @see SaleLifecycleEligibilityService.canTransitionTo */
  abstract canTransitionTo(
    currentState: SaleState,
    targetStatus: SaleStatus,
  ): boolean;
}
