import { AccountState } from '../../account-state/types/account-state.type.js';
import { AccountStatus } from '../../account-state/types/account-status.type.js';
import { AccountType } from '../../account-state/types/account-type.type.js';
import { AccountArchivalAssessment } from '../types/account-archival-assessment.type.js';
import { AccountIdentifiers } from '../types/account-identifiers.type.js';
import { ArchiveAccountCommand } from '../types/archive-account-command.type.js';
import { CreateAccountCommand } from '../types/create-account-command.type.js';
import { DeactivateAccountCommand } from '../types/deactivate-account-command.type.js';
import { ReactivateAccountCommand } from '../types/reactivate-account-command.type.js';
import { UpdateAccountInformationCommand } from '../types/update-account-information-command.type.js';

/**
 * Account Manager: creates, organizes and manages the financial accounts
 * of the chart of accounts while protecting its integrity.
 *
 *   Component        Question
 *   Account State    Is this individual account valid?
 *   Account Manager  Is this account operation permitted within the
 *                    chart of accounts?
 *
 * Each account is an independent Account State; the caller supplies the
 * complete, authoritative chart of accounts. Every rule lives in
 * account-manager-invariants; the work is split across focused
 * sub-services, one folder each:
 * - account-manager-creation              createAccount
 * - account-manager-identity              id and code uniqueness
 * - account-manager-information           updateAccountInformation
 * - account-manager-lifecycle-policy      canTransitionTo
 * - account-manager-lifecycle-transition  steps shared by the lifecycle
 * - account-manager-deactivation          ACTIVE -> INACTIVE
 * - account-manager-reactivation          INACTIVE -> ACTIVE
 * - account-manager-archival              INACTIVE -> ARCHIVED
 * - account-manager-retrieval             find and list accounts
 * - account-manager-eligibility           posting eligibility
 *
 * Policies (RetailCore's, not universal accounting rules): ids and codes
 * are permanent and never reused; the lifecycle is strict; accounts are
 * never deleted (ACI-09); deactivation is allowed with a nonzero
 * balance; archival needs a zero balance and nothing outstanding.
 *
 * Not responsible for: single-account invariants (Account State),
 * balances, postings and trial balances (Ledger Manager), journal entries
 * (Journal Entry Manager), debit-credit equality (Accounting Validator),
 * accounting effects of sales (Accounting Processor), or payments
 * (Payment Engine). It manages accounts, not their transactions.
 *
 * Every result is immutable and validated; every operation is
 * synchronous, deterministic and framework-independent.
 */
export abstract class AccountManagerService {
  /** @see AccountManagerCreationService.createAccount */
  abstract createAccount(
    command: CreateAccountCommand,
    existingAccounts: readonly AccountState[],
  ): AccountState;

  /** @see AccountManagerIdentityService.assertAccountIdIsUnique */
  abstract assertAccountIdIsUnique(
    accountId: string,
    accounts: readonly AccountState[],
  ): void;

  /** @see AccountManagerIdentityService.assertAccountCodeIsUnique */
  abstract assertAccountCodeIsUnique(
    code: string,
    accounts: readonly AccountState[],
  ): void;

  /** @see AccountManagerIdentityService.validateAccountIdentifiers */
  abstract validateAccountIdentifiers(
    identifiers: AccountIdentifiers,
    accounts: readonly AccountState[],
  ): void;

  /** @see AccountManagerInformationService.updateAccountInformation */
  abstract updateAccountInformation(
    currentAccount: AccountState,
    command: UpdateAccountInformationCommand,
  ): AccountState;

  /** @see AccountManagerLifecyclePolicyService.canTransitionTo */
  abstract canTransitionTo(
    currentAccount: AccountState,
    targetStatus: AccountStatus,
  ): boolean;

  /** @see AccountManagerDeactivationService.deactivateAccount */
  abstract deactivateAccount(
    currentAccount: AccountState,
    command: DeactivateAccountCommand,
  ): AccountState;

  /** @see AccountManagerReactivationService.reactivateAccount */
  abstract reactivateAccount(
    currentAccount: AccountState,
    command: ReactivateAccountCommand,
  ): AccountState;

  /** @see AccountManagerArchivalService.archiveAccount */
  abstract archiveAccount(
    currentAccount: AccountState,
    command: ArchiveAccountCommand,
    assessment: AccountArchivalAssessment,
  ): AccountState;

  /** @see AccountManagerRetrievalService.findAccountById */
  abstract findAccountById(
    accountId: string,
    accounts: readonly AccountState[],
  ): AccountState | undefined;

  /** @see AccountManagerRetrievalService.findAccountByCode */
  abstract findAccountByCode(
    code: string,
    accounts: readonly AccountState[],
  ): AccountState | undefined;

  /** @see AccountManagerRetrievalService.getAccountsByType */
  abstract getAccountsByType(
    type: AccountType,
    accounts: readonly AccountState[],
  ): readonly AccountState[];

  /** @see AccountManagerRetrievalService.getAccountsByStatus */
  abstract getAccountsByStatus(
    status: AccountStatus,
    accounts: readonly AccountState[],
  ): readonly AccountState[];

  /** @see AccountManagerEligibilityService.isAccountPostable */
  abstract isAccountPostable(currentAccount: AccountState): boolean;

  /** @see AccountManagerEligibilityService.assertAccountIsPostable */
  abstract assertAccountIsPostable(currentAccount: AccountState): void;
}
