import { AccountState } from '../../../account-state/types/account-state.type.js';
import { ReactivateAccountCommand } from '../../types/reactivate-account-command.type.js';

/**
 * Account Manager Reactivation: restores an inactive account to
 * operational use. It is the same account, not a new one: same identity,
 * code and financial history. An archived account is never reactivated.
 */
export abstract class AccountManagerReactivationService {
  /**
   * Command valid -> current account valid -> command names it (AM-26)
   * -> status is INACTIVE (AM-25, AM-28) -> status ACTIVE (AM-27),
   * history unchanged (AM-29).
   * @returns a new, frozen state; the original is not modified.
   * @throws naming the first violated rule.
   */
  abstract reactivateAccount(
    currentAccount: AccountState,
    command: ReactivateAccountCommand,
  ): AccountState;
}
