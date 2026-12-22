import {
  ARCHIVED_ACCOUNT_STATUS,
  IMMUTABLE_ACCOUNT_FIELDS,
  SYSTEM_ASSIGNED_ACCOUNT_FIELDS,
} from '../../constants/account-state.constants.js';
import { InvalidAccountStateError } from '../../errors/account-state.errors.js';
import { AccountStateChanges } from '../../types/account-state-changes.type.js';
import { AccountStateErrorCode } from '../../types/account-state-error-code.enum.js';
import { AccountState } from '../../types/account-state.type.js';
import { CreateAccountStateInput } from '../../types/create-account-state-input.type.js';
import {
  isAccountCode,
  isAccountStatus,
  isAccountType,
  isChangeableAccountField,
  isCreateAccountInputField,
  isNonBlankString,
  isSupportedAccountCurrency,
} from '../../utils/account-state.utils.js';
import { AccountStateInvariantsService } from './account-state-invariants.interface.service.js';

export class AccountStateInvariantsServiceImpl extends AccountStateInvariantsService {
  // ---------- state
  validateAccountState(state: AccountState): void {
    this.validateAccountObject(state);
    this.validateAccountId(state.accountId);
    this.validateAccountCode(state.code);
    this.validateAccountName(state.name);
    this.validateAccountDescription(state.description);
    this.validateAccountType(state.type);
    this.validateAccountCurrency(state.currency);
    this.validateAccountStatus(state.status);
  }

  validateAccountObject(state: AccountState): void {
    if (typeof state !== 'object' || state === null) {
      this.fail(AccountStateErrorCode.INVALID_ACCOUNT_STATE);
    }
  }

  validateAccountId(accountId: string): void {
    if (!isNonBlankString(accountId)) {
      this.fail(AccountStateErrorCode.INVALID_ACCOUNT_ID);
    }
  }

  validateAccountCode(code: string): void {
    if (!isAccountCode(code)) {
      this.fail(AccountStateErrorCode.INVALID_ACCOUNT_CODE);
    }
  }

  validateAccountName(name: string): void {
    if (!isNonBlankString(name)) {
      this.fail(AccountStateErrorCode.INVALID_ACCOUNT_NAME);
    }
  }

  validateAccountDescription(description: string): void {
    if (typeof description !== 'string') {
      this.fail(AccountStateErrorCode.INVALID_ACCOUNT_DESCRIPTION);
    }
  }

  validateAccountType(type: AccountState['type']): void {
    if (!isAccountType(type)) {
      this.fail(AccountStateErrorCode.INVALID_ACCOUNT_TYPE);
    }
  }

  validateAccountCurrency(currency: string): void {
    if (!isSupportedAccountCurrency(currency)) {
      this.fail(AccountStateErrorCode.UNSUPPORTED_CURRENCY);
    }
  }

  validateAccountStatus(status: AccountState['status']): void {
    if (!isAccountStatus(status)) {
      this.fail(AccountStateErrorCode.INVALID_ACCOUNT_STATUS);
    }
  }

  // ---------- creation input
  validateCreateAccountInput(input: CreateAccountStateInput): void {
    if (typeof input !== 'object' || input === null) {
      this.fail(AccountStateErrorCode.INVALID_ACCOUNT_INPUT);
    }
  }

  validateInputHasNoAssignedFields(input: CreateAccountStateInput): void {
    for (const field of Object.keys(input)) {
      const code = SYSTEM_ASSIGNED_ACCOUNT_FIELDS[field as keyof AccountState];
      if (code !== undefined) {
        this.fail(code);
      }
    }
  }

  validateInputHasOnlyKnownProperties(input: CreateAccountStateInput): void {
    if (!Object.keys(input).every(isCreateAccountInputField)) {
      this.fail(AccountStateErrorCode.UNEXPECTED_INPUT_PROPERTY);
    }
  }

  // ---------- transition
  validateAccountChanges(changes: AccountStateChanges): void {
    if (typeof changes !== 'object' || changes === null) {
      this.fail(AccountStateErrorCode.INVALID_ACCOUNT_CHANGES);
    }
  }

  validateChangesKeepPermanentFields(changes: AccountStateChanges): void {
    for (const field of Object.keys(changes)) {
      const code = IMMUTABLE_ACCOUNT_FIELDS[field as keyof AccountState];
      if (code !== undefined) {
        this.fail(code);
      }
    }
  }

  validateChangesHaveOnlyKnownProperties(changes: AccountStateChanges): void {
    if (!Object.keys(changes).every(isChangeableAccountField)) {
      this.fail(AccountStateErrorCode.UNEXPECTED_CHANGE_PROPERTY);
    }
  }

  validateAccountIsNotArchived(state: AccountState): void {
    if (state.status === ARCHIVED_ACCOUNT_STATUS) {
      this.fail(AccountStateErrorCode.ARCHIVED_ACCOUNT_CHANGE_NOT_ALLOWED);
    }
  }

  private fail(code: AccountStateErrorCode): never {
    throw new InvalidAccountStateError(code);
  }
}
