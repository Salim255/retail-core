import { AccountState } from '../../types/account-state.type.js';

/**
 * Account State Identity: the permanent internal identity. Financial
 * transactions reference the account id, never its name, so an account
 * can be renamed without breaking its history. The code is the business
 * identifier within the chart of accounts.
 */
export abstract class AccountStateIdentityService {
  /**
   * @returns the account id of a valid account, e.g. "ACC-001".
   * @throws InvalidAccountStateError if the state is invalid.
   */
  abstract getAccountIdentity(state: AccountState): string;
}
