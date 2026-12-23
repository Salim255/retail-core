import { AccountState } from '../../../account-state/types/account-state.type.js';
import { AccountStatus } from '../../../account-state/types/account-status.type.js';
import { AccountCommand } from '../../types/account-command.type.js';

/**
 * Account Manager Lifecycle Transition: the steps every lifecycle
 * operation (deactivation, reactivation, archival) shares. A status
 * change never alters the account's identity, code, other properties or
 * financial history (AM-23, AM-24, AM-29, AM-37).
 */
export abstract class AccountManagerLifecycleTransitionService {
  /**
   * Command object -> only accountId -> id format.
   * @throws naming the first violated rule.
   */
  abstract assertLifecycleCommandIsValid(command: AccountCommand): void;

  /**
   * Current account valid -> command names it -> the policy allows the
   * target status (no same-status transition; ARCHIVED is terminal).
   * @throws naming the first violated rule.
   */
  abstract assertLifecycleTransitionAllowed(
    currentAccount: AccountState,
    command: AccountCommand,
    targetStatus: AccountStatus,
  ): void;

  /**
   * Moves the account to the target status through Account State
   * (transitionAccountState).
   * @returns a new, frozen state; the original is not modified.
   */
  abstract changeAccountStatus(
    currentAccount: AccountState,
    targetStatus: AccountStatus,
  ): AccountState;
}
