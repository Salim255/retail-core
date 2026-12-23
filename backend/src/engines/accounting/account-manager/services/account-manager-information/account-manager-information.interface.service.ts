import { AccountState } from '../../../account-state/types/account-state.type.js';
import { UpdateAccountInformationCommand } from '../../types/update-account-information-command.type.js';

/**
 * Account Manager Information: changes an account's name and description
 * without touching its identity or financial meaning.
 *
 *   Cash -> Main Store Cash: still ACC-001, 1000, ASSET, EUR; every
 *   historical transaction still references ACC-001.
 *
 *   Property     Modifiable?
 *   accountId    no
 *   code         no
 *   name         yes (never empty)
 *   description  yes (empty allowed)
 *   type         no
 *   currency     no
 *   status       only through the lifecycle operations
 *   balance      not stored in Account State
 *
 * Supplying the current name or description is a valid no-op. The new
 * state is built by Account State (transitionAccountState).
 */
export abstract class AccountManagerInformationService {
  /**
   * Command object -> only accountId, name, description (AM-18) -> id
   * format -> something supplied (AM-14) -> current account valid
   * (AM-11) -> command names it (AM-12) -> not archived (AM-13) -> new
   * state built and validated by Account State (AM-15..17).
   * @returns a new, frozen state; the original is not modified (AM-19).
   * @throws InvalidAccountManagementError or InvalidAccountStateError
   *   naming the first violated rule.
   */
  abstract updateAccountInformation(
    currentAccount: AccountState,
    command: UpdateAccountInformationCommand,
  ): AccountState;
}
