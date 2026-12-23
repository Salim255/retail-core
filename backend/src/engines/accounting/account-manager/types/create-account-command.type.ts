import { AccountType } from '../../account-state/types/account-type.type.js';

/**
 * A request to add an account to the chart of accounts. Currency (EUR)
 * and status (ACTIVE) are assigned by Account State, never chosen; a
 * financial account never starts with a balance.
 */
export interface CreateAccountCommand {
  readonly accountId: string;
  readonly code: string;
  readonly name: string;
  /** Defaults to an empty string. */
  readonly description?: string;
  readonly type: AccountType;
}
