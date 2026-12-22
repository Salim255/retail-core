import { AccountStateChanges } from '../../types/account-state-changes.type.js';
import { AccountState } from '../../types/account-state.type.js';
import { CreateAccountStateInput } from '../../types/create-account-state-input.type.js';

/**
 * Account State Invariants: the single place where Account State rules
 * are enforced, one method per rule. The other services only orchestrate
 * them. Every rule is local to one account: global uniqueness of ids and
 * codes, lifecycle eligibility and posting eligibility need more context
 * and belong to the Account Manager and the Ledger.
 *
 * State (ASI-01..07), in validation order:
 *   object -> id -> code -> name -> description -> type -> currency ->
 *   status
 * Creation input: an object, without currency or status (assigned), and
 * without any other unknown property.
 * Transition (ATI-01..05): changes are an object; id, code, type and
 * currency never change; nothing else beyond name, description and
 * status; an archived account never changes.
 *
 * A valid state is not an account eligible for postings: an INACTIVE or
 * ARCHIVED account is still valid. Nothing is ever silently corrected.
 *
 * Every method throws InvalidAccountStateError naming the violated rule.
 */
export abstract class AccountStateInvariantsService {
  // ---------- state
  /** ASI-01..07, in order: the whole account is valid. */
  abstract validateAccountState(state: AccountState): void;

  /** The state is an object. */
  abstract validateAccountObject(state: AccountState): void;

  /** AS-01, AS-02, ASI-01: the id is a non-blank string. */
  abstract validateAccountId(accountId: string): void;

  /**
   * AS-04, AS-05, AS-06, ASI-02: the code is a non-empty string of ASCII
   * digits; leading zeros are part of it.
   */
  abstract validateAccountCode(code: string): void;

  /** ASI-03: the name is a non-blank string. */
  abstract validateAccountName(name: string): void;

  /** ASI-04: the description is a string (empty allowed). */
  abstract validateAccountDescription(description: string): void;

  /** AS-09, AS-10, ASI-05: the type is one of the five supported. */
  abstract validateAccountType(type: AccountState['type']): void;

  /** ASI-06: the currency is EUR. */
  abstract validateAccountCurrency(currency: string): void;

  /** AS-13, ASI-07: the status is ACTIVE, INACTIVE or ARCHIVED. */
  abstract validateAccountStatus(status: AccountState['status']): void;

  // ---------- creation input
  /** The input is an object. */
  abstract validateCreateAccountInput(input: CreateAccountStateInput): void;

  /** The caller does not choose the currency or the initial status. */
  abstract validateInputHasNoAssignedFields(
    input: CreateAccountStateInput,
  ): void;

  /** The input carries no property besides its five fields. */
  abstract validateInputHasOnlyKnownProperties(
    input: CreateAccountStateInput,
  ): void;

  // ---------- transition
  /** The changes are an object. */
  abstract validateAccountChanges(changes: AccountStateChanges): void;

  /**
   * ATI-01..04: no permanent field is given, even with its current value;
   * each is rejected with its own rule.
   */
  abstract validateChangesKeepPermanentFields(
    changes: AccountStateChanges,
  ): void;

  /** Only name, description and status may be given. */
  abstract validateChangesHaveOnlyKnownProperties(
    changes: AccountStateChanges,
  ): void;

  /** AS-15, ATI-05: an archived account never transitions. */
  abstract validateAccountIsNotArchived(state: AccountState): void;
}
