import { AccountType } from './account-type.type.js';

/**
 * What the caller supplies to create an account. Currency (EUR) and
 * status (ACTIVE) are assigned, never chosen by the caller.
 */
export interface CreateAccountStateInput {
  readonly accountId: string;
  readonly code: string;
  readonly name: string;
  /** Defaults to an empty string. */
  readonly description?: string;
  readonly type: AccountType;
}
