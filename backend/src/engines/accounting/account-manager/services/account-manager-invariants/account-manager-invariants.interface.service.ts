import { AccountState } from '../../../account-state/types/account-state.type.js';
import { AccountStatus } from '../../../account-state/types/account-status.type.js';
import { AccountType } from '../../../account-state/types/account-type.type.js';
import { AccountArchivalAssessment } from '../../types/account-archival-assessment.type.js';
import { AccountCommand } from '../../types/account-command.type.js';
import { AccountIdentifiers } from '../../types/account-identifiers.type.js';
import { UpdateAccountInformationCommand } from '../../types/update-account-information-command.type.js';

/**
 * Account Manager Invariants: the single place where Account Manager
 * rules are enforced, one method per rule. The other services only
 * orchestrate them.
 *
 * Account State guards one account; these rules guard the chart of
 * accounts as a whole and the operations on it. Two individually valid
 * accounts sharing code 1000 still make an invalid collection.
 *
 *   ACI-01 every account satisfies Account State invariants
 *   ACI-02 no two accounts share an id
 *   ACI-03 no two accounts share a code
 *   ACI-04/05 archived ids and codes stay reserved forever
 *   ACI-06 identity and classification are immutable (Account State)
 *   ACI-07 every transition follows the lifecycle policy
 *   ACI-08 archived accounts are never modified or reopened
 *   ACI-09 accounts are never deleted (no such operation exists)
 *
 * Single-account rules (id, code, type, status formats and the whole
 * state) are reused from Account State, never redefined, and raise its
 * InvalidAccountStateError. The rest throw InvalidAccountManagementError.
 */
export abstract class AccountManagerInvariantsService {
  // ---------- collection
  /** ACI-01..03: a list of valid accounts with unique ids and codes. */
  abstract validateAccountCollection(accounts: readonly AccountState[]): void;

  /** The chart of accounts is a list. */
  abstract validateAccountCollectionIsList(
    accounts: readonly AccountState[],
  ): void;

  /** ACI-01: every account satisfies Account State invariants. */
  abstract validateCollectionAccountsAreValid(
    accounts: readonly AccountState[],
  ): void;

  /** ACI-02: no two accounts share an id. */
  abstract validateCollectionAccountIdsAreUnique(
    accounts: readonly AccountState[],
  ): void;

  /** ACI-03: no two accounts share a code. */
  abstract validateCollectionAccountCodesAreUnique(
    accounts: readonly AccountState[],
  ): void;

  // ---------- single account (reused from Account State)
  /** ACI-01, AM-08, AM-11: the account satisfies Account State invariants. */
  abstract validateAccountState(account: AccountState): void;

  /** The id is a non-blank string. */
  abstract validateAccountId(accountId: string): void;

  /** The code is a non-empty string of ASCII digits. */
  abstract validateAccountCode(code: string): void;

  /** The type is one of the five supported. */
  abstract validateAccountType(type: AccountType): void;

  /** The status is ACTIVE, INACTIVE or ARCHIVED. */
  abstract validateAccountStatus(status: AccountStatus): void;

  // ---------- commands
  /** AM-01: the command is an object. */
  abstract validateAccountCommand(command: object): void;

  /** AM-09, AM-18: the command carries no unsupported property. */
  abstract validateCommandHasOnlyFields(
    command: object,
    fields: readonly string[],
  ): void;

  /** AM-12, AM-21, AM-26, AM-31: the command names this account. */
  abstract validateCommandMatchesAccount(
    command: AccountCommand,
    account: AccountState,
  ): void;

  /** The identifiers to check are an object. */
  abstract validateAccountIdentifiers(identifiers: AccountIdentifiers): void;

  // ---------- uniqueness (any status reserves its identifiers)
  /** AM-02, ACI-04: no account, even archived, has this id. */
  abstract validateAccountIdIsUnique(
    accountId: string,
    accounts: readonly AccountState[],
  ): void;

  /** AM-03, ACI-05: no account, even archived, has this code. */
  abstract validateAccountCodeIsUnique(
    code: string,
    accounts: readonly AccountState[],
  ): void;

  // ---------- information
  /** AM-13, ACI-08: an archived account is never modified. */
  abstract validateAccountIsNotArchived(account: AccountState): void;

  /** AM-14: at least one descriptive field is supplied. */
  abstract validateInformationUpdateIsNotEmpty(
    command: UpdateAccountInformationCommand,
  ): void;

  // ---------- lifecycle
  /** ACI-07: whether the lifecycle policy allows from -> to. */
  abstract isTransitionAllowed(from: AccountStatus, to: AccountStatus): boolean;

  /** AM-20, AM-25, AM-28, AM-30: the policy allows this transition. */
  abstract validateTransitionAllowed(
    account: AccountState,
    targetStatus: AccountStatus,
  ): void;

  // ---------- archival
  /**
   * A trusted assessment is supplied: an object with exactly accountId,
   * currency, a finite balance and a boolean hasOutstandingReferences.
   */
  abstract validateArchivalAssessment(
    assessment: AccountArchivalAssessment,
  ): void;

  /** AM-32: the assessment belongs to this account. */
  abstract validateAssessmentBelongsToAccount(
    assessment: AccountArchivalAssessment,
    account: AccountState,
  ): void;

  /** AM-33: the assessment is in the account currency. */
  abstract validateAssessmentCurrencyMatches(
    assessment: AccountArchivalAssessment,
    account: AccountState,
  ): void;

  /** AM-34: the balance is exactly zero (positive and negative refused). */
  abstract validateAccountBalanceIsZero(
    assessment: AccountArchivalAssessment,
  ): void;

  /** AM-35: no outstanding obligation or pending operation needs it. */
  abstract validateNoOutstandingReferences(
    assessment: AccountArchivalAssessment,
  ): void;

  // ---------- eligibility
  /** Whether the account's status may receive new postings. */
  abstract isAccountPostable(account: AccountState): boolean;

  /** Only an ACTIVE account receives new postings. */
  abstract validateAccountIsPostable(account: AccountState): void;
}
