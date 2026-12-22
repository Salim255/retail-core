import { AccountStatus } from './account-status.type.js';

/**
 * The only properties a transition may change. Identity, code, type and
 * currency are permanent: changing them would change the meaning of the
 * historical transactions that reference the account.
 */
export interface AccountStateChanges {
  readonly name?: string;
  readonly description?: string;
  readonly status?: AccountStatus;
}
