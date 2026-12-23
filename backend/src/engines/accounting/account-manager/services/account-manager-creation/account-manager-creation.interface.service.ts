import { AccountState } from '../../../account-state/types/account-state.type.js';
import { CreateAccountCommand } from '../../types/create-account-command.type.js';

/**
 * Account Manager Creation: adds a financial account to the chart of
 * accounts without conflicting with any existing one.
 *
 *   { ACC-001, 1000, Cash, ASSET } -> ACC-001 Cash, 1000, ASSET, EUR,
 *   ACTIVE (normal balance side DEBIT)
 *
 * Construction is delegated to Account State (createAccountState), which
 * assigns EUR and ACTIVE and checks every field. Creating an account
 * creates no money, revenue or opening balance: a balance is a posted
 * accounting transaction.
 *
 * Uniqueness assumes the given collection is the complete, authoritative
 * chart of accounts; it does not guard against concurrent creation.
 */
export abstract class AccountManagerCreationService {
  /**
   * Command object (AM-01) -> only known properties (AM-09) -> existing
   * collection valid (ACI-01..03) -> account built by Account State
   * (AM-04..08) -> id unique (AM-02) -> code unique (AM-03).
   * @returns the new, frozen ACTIVE account; existing accounts are not
   *   modified (AM-10).
   * @throws InvalidAccountManagementError or InvalidAccountStateError
   *   naming the first violated rule.
   */
  abstract createAccount(
    command: CreateAccountCommand,
    existingAccounts: readonly AccountState[],
  ): AccountState;
}
