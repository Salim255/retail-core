import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleStatus } from '../../../sale-state/types/sale-status.type.js';
import { SaleLifecycleCommand } from '../../types/sale-lifecycle-command.type.js';

/**
 * Sale Lifecycle Invariants: the single place where lifecycle rules are
 * enforced, one method per rule. The other lifecycle services only call
 * them, in order.
 *
 * Invariants:
 * - a command is an object naming a non-blank sale id
 * - the command is meant for the sale it is applied to
 * - a target status is one of the four sale statuses
 * - COMPLETED and CANCELLED are terminal: nothing leaves them
 * - repeating the current status is rejected (strict policy)
 * - only the transitions of SALE_LIFECYCLE_TRANSITIONS are permitted
 * - a sale enters checkout only with at least one item
 *
 * Every validate method throws InvalidSaleLifecycleError naming the
 * violated rule, except where noted.
 */
export abstract class SaleLifecycleInvariantsService {
  /**
   * The sale state is structurally valid.
   * @throws InvalidSaleStateError if it is not.
   */
  abstract validateSaleState(state: SaleState): void;

  /** The command is an object. */
  abstract validateLifecycleCommand(command: SaleLifecycleCommand): void;

  /** The command names a non-blank sale id. */
  abstract validateCommandSaleId(command: SaleLifecycleCommand): void;

  /** The command names the sale it is applied to (case-sensitive). */
  abstract validateCommandTargetsSale(
    state: SaleState,
    command: SaleLifecycleCommand,
  ): void;

  /** The target is one of OPEN, PENDING_PAYMENT, COMPLETED, CANCELLED. */
  abstract validateTargetStatus(targetStatus: SaleStatus): void;

  /** The sale is not COMPLETED or CANCELLED. */
  abstract validateSaleIsNotTerminal(state: SaleState): void;

  /** The sale is not already in the target status. */
  abstract validateSaleIsNotAlreadyIn(
    state: SaleState,
    targetStatus: SaleStatus,
  ): void;

  /** The state machine permits the move from the sale's status. */
  abstract validateTransitionIsPermitted(
    state: SaleState,
    targetStatus: SaleStatus,
  ): void;

  /** Same rule as validateTransitionIsPermitted, answered without throwing. */
  abstract isTransitionPermitted(
    state: SaleState,
    targetStatus: SaleStatus,
  ): boolean;

  /** The sale has at least one item (required before checkout). */
  abstract validateSaleHasItems(state: SaleState): void;
}
