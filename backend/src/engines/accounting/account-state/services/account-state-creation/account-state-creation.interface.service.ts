import { AccountState } from '../../types/account-state.type.js';
import { CreateAccountStateInput } from '../../types/create-account-state-input.type.js';

/**
 * Account State Creation: builds a new account from the caller's input
 * with its assigned values:
 *
 *   Property     Value
 *   currency     EUR (never chosen by the caller)
 *   status       ACTIVE (AS-14, never chosen by the caller)
 *   description  "" when omitted
 *
 * Example: { accountId: "ACC-001", code: "1000", name: "Cash", type:
 * "ASSET" } -> Cash, ASSET, EUR, ACTIVE.
 *
 * Whether the id or code is already used by another account is the
 * Account Manager's question.
 */
export abstract class AccountStateCreationService {
  /**
   * Input object -> no currency or status -> only known properties ->
   * the new account satisfies every Account State invariant.
   * @returns a new, frozen ACTIVE account; the input is not modified.
   * @throws InvalidAccountStateError naming the first violated rule.
   */
  abstract createAccountState(input: CreateAccountStateInput): AccountState;
}
