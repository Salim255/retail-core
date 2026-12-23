import { AccountState } from '../../../account-state/types/account-state.type.js';
import { DeactivateAccountCommand } from '../../types/deactivate-account-command.type.js';

/**
 * Account Manager Deactivation: temporarily disables an account, e.g. a
 * bank account the business stops using. New postings are blocked; its
 * history, balance and identity are untouched.
 *
 *   Bank ACTIVE (posting permitted) -> Bank INACTIVE (posting blocked)
 *
 * An account may be deactivated with a nonzero balance; it must be
 * reactivated before it can receive further postings.
 */
export abstract class AccountManagerDeactivationService {
  /**
   * Command valid -> current account valid -> command names it (AM-21)
   * -> status is ACTIVE (AM-20) -> status INACTIVE (AM-22), nothing else
   * changes (AM-23).
   * @returns a new, frozen state; the original is not modified.
   * @throws naming the first violated rule.
   */
  abstract deactivateAccount(
    currentAccount: AccountState,
    command: DeactivateAccountCommand,
  ): AccountState;
}
