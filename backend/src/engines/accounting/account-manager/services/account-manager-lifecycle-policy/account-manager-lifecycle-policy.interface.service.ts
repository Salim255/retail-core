import { AccountState } from '../../../account-state/types/account-state.type.js';
import { AccountStatus } from '../../../account-state/types/account-status.type.js';

/**
 * Account Manager Lifecycle Policy: whether the structural lifecycle
 * (ALLOWED_ACCOUNT_TRANSITIONS) lets an account reach a status.
 *
 *   canTransitionTo(active, "INACTIVE")    true
 *   canTransitionTo(active, "ARCHIVED")    false
 *   canTransitionTo(inactive, "ARCHIVED")  true
 *   canTransitionTo(archived, "ACTIVE")    false
 *
 * Structural eligibility is not financial eligibility: archiving an
 * inactive account still needs a trusted archival assessment.
 */
export abstract class AccountManagerLifecyclePolicyService {
  /**
   * Current account valid -> target status recognized -> policy.
   * @throws InvalidAccountStateError on an invalid account or status.
   */
  abstract canTransitionTo(
    currentAccount: AccountState,
    targetStatus: AccountStatus,
  ): boolean;
}
