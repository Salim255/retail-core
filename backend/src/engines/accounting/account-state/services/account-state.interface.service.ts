import { AccountBalanceSide } from '../types/account-balance-side.type.js';
import { AccountState } from '../types/account-state.type.js';
import { AccountStatus } from '../types/account-status.type.js';
import { AccountType } from '../types/account-type.type.js';
import { CreateAccountStateInput } from '../types/create-account-state-input.type.js';

/**
 * Account State: one financial account and the guardian of its validity.
 * It answers: which account is this (id), how the business identifies it
 * (code), what it represents (type) and whether it is operational
 * (status). It describes where financial effects are recorded; it never
 * records them.
 *
 *   ACC-001  1000  Cash           ASSET    DEBIT   EUR  ACTIVE
 *   ACC-008  4000  Sales Revenue  REVENUE  CREDIT  EUR  ACTIVE
 *
 * It stores no balance: journal entries are the single source of truth
 * and the Ledger Manager derives balances from them, as available
 * quantity is derived in the Inventory Engine. Nor does it store the
 * normal balance side: it follows from the type.
 *
 * This is the public contract. Its work is split across focused
 * sub-services, one folder each:
 * - account-state-invariants    every rule, one method each
 * - account-state-creation      createAccountState
 * - account-state-identity      getAccountIdentity
 * - account-state-balance-side  getNormalBalanceSide
 * - account-state-transition    controlled changes (internal to the
 *                               Accounting Engine, exported by the module)
 *
 * Not responsible for: global uniqueness of ids and codes, the chart of
 * accounts or lifecycle eligibility (Account Manager), journal entries
 * (Journal Entry Manager), debit-credit equality (Accounting Validator),
 * postings, balances and trial balances (Ledger Manager), or turning
 * sales into entries (Accounting Processor).
 *
 * Scope: one EUR accounting book, five account types without contra
 * accounts, numeric codes kept as strings. Every state is immutable;
 * every operation is synchronous, deterministic and
 * framework-independent.
 */
export abstract class AccountStateService {
  /** @see AccountStateCreationService.createAccountState */
  abstract createAccountState(input: CreateAccountStateInput): AccountState;

  /** @see AccountStateInvariantsService.validateAccountState */
  abstract validateAccountState(state: AccountState): void;

  /** @see AccountStateInvariantsService.validateAccountId */
  abstract validateAccountId(accountId: string): void;

  /** @see AccountStateInvariantsService.validateAccountCode */
  abstract validateAccountCode(code: string): void;

  /** @see AccountStateInvariantsService.validateAccountType */
  abstract validateAccountType(type: AccountType): void;

  /** @see AccountStateInvariantsService.validateAccountStatus */
  abstract validateAccountStatus(status: AccountStatus): void;

  /** @see AccountStateIdentityService.getAccountIdentity */
  abstract getAccountIdentity(state: AccountState): string;

  /** @see AccountStateBalanceSideService.getNormalBalanceSide */
  abstract getNormalBalanceSide(state: AccountState): AccountBalanceSide;
}
