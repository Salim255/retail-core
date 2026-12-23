import { AccountStateService } from '../../../account-state/services/account-state.interface.service.js';
import { AccountState } from '../../../account-state/types/account-state.type.js';
import { AccountStatus } from '../../../account-state/types/account-status.type.js';
import { AccountType } from '../../../account-state/types/account-type.type.js';
import {
  ACCOUNT_ARCHIVAL_ASSESSMENT_FIELDS,
  ALLOWED_ACCOUNT_TRANSITIONS,
  ARCHIVABLE_ACCOUNT_BALANCE,
  ARCHIVED_ACCOUNT_STATUS,
  POSTABLE_ACCOUNT_STATUS,
} from '../../constants/account-manager.constants.js';
import { InvalidAccountManagementError } from '../../errors/account-manager.errors.js';
import { AccountArchivalAssessment } from '../../types/account-archival-assessment.type.js';
import { AccountCommand } from '../../types/account-command.type.js';
import { AccountIdentifiers } from '../../types/account-identifiers.type.js';
import { AccountManagerErrorCode } from '../../types/account-manager-error-code.enum.js';
import { UpdateAccountInformationCommand } from '../../types/update-account-information-command.type.js';
import {
  hasAccountInformation,
  hasDuplicateValues,
  hasOnlyFields,
  isNonBlankString,
  isObject,
} from '../../utils/account-manager.utils.js';
import { AccountManagerInvariantsService } from './account-manager-invariants.interface.service.js';

export class AccountManagerInvariantsServiceImpl extends AccountManagerInvariantsService {
  constructor(private readonly accountState: AccountStateService) {
    super();
  }

  // ---------- collection
  validateAccountCollection(accounts: readonly AccountState[]): void {
    this.validateAccountCollectionIsList(accounts);
    this.validateCollectionAccountsAreValid(accounts);
    this.validateCollectionAccountIdsAreUnique(accounts);
    this.validateCollectionAccountCodesAreUnique(accounts);
  }

  validateAccountCollectionIsList(accounts: readonly AccountState[]): void {
    if (!Array.isArray(accounts)) {
      this.fail(AccountManagerErrorCode.INVALID_ACCOUNT_COLLECTION);
    }
  }

  validateCollectionAccountsAreValid(accounts: readonly AccountState[]): void {
    for (const account of accounts) {
      this.accountState.validateAccountState(account);
    }
  }

  validateCollectionAccountIdsAreUnique(
    accounts: readonly AccountState[],
  ): void {
    if (hasDuplicateValues(accounts.map((account) => account.accountId))) {
      this.fail(AccountManagerErrorCode.ACCOUNT_COLLECTION_INTEGRITY_VIOLATION);
    }
  }

  validateCollectionAccountCodesAreUnique(
    accounts: readonly AccountState[],
  ): void {
    if (hasDuplicateValues(accounts.map((account) => account.code))) {
      this.fail(AccountManagerErrorCode.ACCOUNT_COLLECTION_INTEGRITY_VIOLATION);
    }
  }

  // ---------- single account (reused from Account State)
  validateAccountState(account: AccountState): void {
    this.accountState.validateAccountState(account);
  }

  validateAccountId(accountId: string): void {
    this.accountState.validateAccountId(accountId);
  }

  validateAccountCode(code: string): void {
    this.accountState.validateAccountCode(code);
  }

  validateAccountType(type: AccountType): void {
    this.accountState.validateAccountType(type);
  }

  validateAccountStatus(status: AccountStatus): void {
    this.accountState.validateAccountStatus(status);
  }

  // ---------- commands
  validateAccountCommand(command: object): void {
    if (!isObject(command)) {
      this.fail(AccountManagerErrorCode.INVALID_ACCOUNT_COMMAND);
    }
  }

  validateCommandHasOnlyFields(
    command: object,
    fields: readonly string[],
  ): void {
    if (!hasOnlyFields(command, fields)) {
      this.fail(AccountManagerErrorCode.UNEXPECTED_COMMAND_PROPERTY);
    }
  }

  validateCommandMatchesAccount(
    command: AccountCommand,
    account: AccountState,
  ): void {
    if (command.accountId !== account.accountId) {
      this.fail(AccountManagerErrorCode.ACCOUNT_ID_MISMATCH);
    }
  }

  validateAccountIdentifiers(identifiers: AccountIdentifiers): void {
    if (!isObject(identifiers)) {
      this.fail(AccountManagerErrorCode.INVALID_ACCOUNT_IDENTIFIERS);
    }
  }

  // ---------- uniqueness
  validateAccountIdIsUnique(
    accountId: string,
    accounts: readonly AccountState[],
  ): void {
    if (accounts.some((account) => account.accountId === accountId)) {
      this.fail(AccountManagerErrorCode.DUPLICATE_ACCOUNT_ID);
    }
  }

  validateAccountCodeIsUnique(
    code: string,
    accounts: readonly AccountState[],
  ): void {
    if (accounts.some((account) => account.code === code)) {
      this.fail(AccountManagerErrorCode.DUPLICATE_ACCOUNT_CODE);
    }
  }

  // ---------- information
  validateAccountIsNotArchived(account: AccountState): void {
    if (account.status === ARCHIVED_ACCOUNT_STATUS) {
      this.fail(
        AccountManagerErrorCode.ARCHIVED_ACCOUNT_MODIFICATION_NOT_ALLOWED,
      );
    }
  }

  validateInformationUpdateIsNotEmpty(
    command: UpdateAccountInformationCommand,
  ): void {
    if (!hasAccountInformation(command)) {
      this.fail(AccountManagerErrorCode.EMPTY_ACCOUNT_INFORMATION_UPDATE);
    }
  }

  // ---------- lifecycle
  isTransitionAllowed(from: AccountStatus, to: AccountStatus): boolean {
    return ALLOWED_ACCOUNT_TRANSITIONS[from].includes(to);
  }

  validateTransitionAllowed(
    account: AccountState,
    targetStatus: AccountStatus,
  ): void {
    if (!this.isTransitionAllowed(account.status, targetStatus)) {
      this.fail(AccountManagerErrorCode.ACCOUNT_TRANSITION_NOT_ALLOWED);
    }
  }

  // ---------- archival
  validateArchivalAssessment(assessment: AccountArchivalAssessment): void {
    if (
      !isObject(assessment) ||
      !hasOnlyFields(assessment, ACCOUNT_ARCHIVAL_ASSESSMENT_FIELDS) ||
      !isNonBlankString(assessment.accountId) ||
      !isNonBlankString(assessment.currency) ||
      !Number.isFinite(assessment.balance) ||
      typeof assessment.hasOutstandingReferences !== 'boolean'
    ) {
      this.fail(AccountManagerErrorCode.INVALID_ARCHIVAL_ASSESSMENT);
    }
  }

  validateAssessmentBelongsToAccount(
    assessment: AccountArchivalAssessment,
    account: AccountState,
  ): void {
    if (assessment.accountId !== account.accountId) {
      this.fail(AccountManagerErrorCode.ARCHIVAL_ASSESSMENT_ACCOUNT_MISMATCH);
    }
  }

  validateAssessmentCurrencyMatches(
    assessment: AccountArchivalAssessment,
    account: AccountState,
  ): void {
    if (assessment.currency !== account.currency) {
      this.fail(AccountManagerErrorCode.ARCHIVAL_ASSESSMENT_CURRENCY_MISMATCH);
    }
  }

  validateAccountBalanceIsZero(assessment: AccountArchivalAssessment): void {
    if (assessment.balance !== ARCHIVABLE_ACCOUNT_BALANCE) {
      this.fail(AccountManagerErrorCode.NONZERO_ACCOUNT_BALANCE);
    }
  }

  validateNoOutstandingReferences(assessment: AccountArchivalAssessment): void {
    if (assessment.hasOutstandingReferences) {
      this.fail(AccountManagerErrorCode.OUTSTANDING_ACCOUNT_REFERENCES);
    }
  }

  // ---------- eligibility
  isAccountPostable(account: AccountState): boolean {
    return account.status === POSTABLE_ACCOUNT_STATUS;
  }

  validateAccountIsPostable(account: AccountState): void {
    if (!this.isAccountPostable(account)) {
      this.fail(AccountManagerErrorCode.ACCOUNT_NOT_POSTABLE);
    }
  }

  private fail(code: AccountManagerErrorCode): never {
    throw new InvalidAccountManagementError(code);
  }
}
