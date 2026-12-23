import { AccountState } from '../../../account-state/types/account-state.type.js';

/**
 * Account Manager Eligibility: whether an account may receive a new
 * posting, at account level only.
 *
 *   EUR 12.10 sale: debit Cash (ACTIVE), credit Sales Revenue (INACTIVE)
 *   -> rejected: balanced, yet one account is not eligible.
 *
 * Whether debit and credit amounts are financially correct is the
 * Accounting Validator's question, never the Account Manager's.
 */
export abstract class AccountManagerEligibilityService {
  /**
   * Account valid -> status is ACTIVE.
   * @throws InvalidAccountStateError on an invalid account.
   */
  abstract isAccountPostable(currentAccount: AccountState): boolean;

  /**
   * Account valid -> status is ACTIVE.
   * @throws InvalidAccountManagementError ACCOUNT_NOT_POSTABLE for an
   *   INACTIVE or ARCHIVED account.
   */
  abstract assertAccountIsPostable(currentAccount: AccountState): void;
}
