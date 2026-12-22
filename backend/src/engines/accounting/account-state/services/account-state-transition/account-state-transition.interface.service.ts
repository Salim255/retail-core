import { AccountStateChanges } from '../../types/account-state-changes.type.js';
import { AccountState } from '../../types/account-state.type.js';

/**
 * Account State Transition: the only way to move an account to a new
 * state. Renaming Cash to Store Cash changes only the name; every journal
 * entry referencing ACC-001 still references the same account.
 *
 * Transition rules:
 * - only name, description and status may be given; an explicit null is
 *   validated, not ignored
 * - ATI-01 id, ATI-02 code, ATI-03 type and ATI-04 currency never change,
 *   even to their current value
 * - ATI-05 an ARCHIVED account never transitions
 * - ATI-06 the result satisfies every Account State invariant
 * - ATI-07 the original state is never modified
 *
 * Which status may follow which, and whether an account may be
 * deactivated or archived, is the Account Manager's policy, decided
 * before calling this.
 *
 * Internal to the Accounting Engine: never an unrestricted update
 * operation for callers.
 */
export abstract class AccountStateTransitionService {
  /**
   * Current valid -> changes object -> no permanent field -> only known
   * properties -> not archived -> result valid.
   * @returns a new, frozen state; neither input is modified.
   * @throws InvalidAccountStateError naming the first violated rule.
   */
  abstract transitionAccountState(
    currentState: AccountState,
    changes: AccountStateChanges,
  ): AccountState;
}
