import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleStatus } from '../../../sale-state/types/sale-status.type.js';
import { SaleLifecycleCommand } from '../../types/sale-lifecycle-command.type.js';

/**
 * Sale Lifecycle Transition: the shared mechanics of every lifecycle
 * operation. It runs the lifecycle rules in order and moves the sale to
 * the target status through Sale State, changing nothing else.
 *
 * Check order: command object -> command sale id -> sale state ->
 * command matches the sale -> not terminal -> not already there ->
 * permitted by the state machine.
 *
 * Internal: callers use the named operations (markSalePendingPayment,
 * reopenSale, completeSale, cancelSale), which add their own business
 * conditions between validating and performing.
 */
export abstract class SaleLifecycleTransitionService {
  /**
   * Runs every lifecycle rule for moving the sale to the target status.
   * @throws InvalidSaleLifecycleError naming the first violated rule.
   * @throws InvalidSaleStateError if the state is invalid.
   */
  abstract validateLifecycleTransition(
    state: SaleState,
    command: SaleLifecycleCommand,
    targetStatus: SaleStatus,
  ): void;

  /**
   * Validates, then moves the sale to the target status.
   * @returns the new immutable state; the given state is never modified.
   * @throws InvalidSaleLifecycleError naming the first violated rule.
   * @throws InvalidSaleStateError if Sale State rejects the result.
   */
  abstract performLifecycleTransition(
    state: SaleState,
    command: SaleLifecycleCommand,
    targetStatus: SaleStatus,
  ): SaleState;
}
