import { AccountState } from '../../../account-state/types/account-state.type.js';
import { AccountArchivalAssessment } from '../../types/account-archival-assessment.type.js';
import { ArchiveAccountCommand } from '../../types/archive-account-command.type.js';

/**
 * Account Manager Archival: permanently retires an inactive account that
 * is no longer needed. Unlike deactivation it cannot be undone, so it
 * also needs trusted financial facts Account State does not hold:
 *
 *   Bank A  INACTIVE  balance EUR 0.00    eligible
 *   Bank B  INACTIVE  balance EUR 500.00  not eligible
 *
 * Historical journal entries are not outstanding references: an account
 * with thousands of past transactions may still be archived. Its id and
 * code stay reserved forever (AM-38), and its history stays (AM-37).
 *
 * Until the Ledger Manager provides authoritative assessments, they come
 * from controlled test fixtures and production archival stays blocked.
 */
export abstract class AccountManagerArchivalService {
  /**
   * Command valid -> assessment supplied and well formed -> current
   * account valid -> command names it (AM-31) -> status is INACTIVE
   * (AM-30) -> assessment for this account (AM-32) and currency (AM-33)
   * -> balance exactly zero (AM-34) -> nothing outstanding (AM-35) ->
   * status ARCHIVED (AM-36).
   * @returns a new, frozen state; the original is not modified.
   * @throws naming the first violated rule.
   */
  abstract archiveAccount(
    currentAccount: AccountState,
    command: ArchiveAccountCommand,
    assessment: AccountArchivalAssessment,
  ): AccountState;
}
