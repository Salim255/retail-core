import {
  ACCOUNT_CODE_PATTERN,
  ACCOUNT_STATUSES,
  ACCOUNT_TYPES,
  CHANGEABLE_ACCOUNT_FIELDS,
  CREATE_ACCOUNT_INPUT_FIELDS,
  SUPPORTED_ACCOUNT_CURRENCIES,
} from '../constants/account-state.constants.js';
import { AccountStateChanges } from '../types/account-state-changes.type.js';
import { AccountState } from '../types/account-state.type.js';
import { AccountStatus } from '../types/account-status.type.js';
import { AccountType } from '../types/account-type.type.js';
import { CreateAccountStateInput } from '../types/create-account-state-input.type.js';

/** True for a string with at least one non-whitespace character. */
export function isNonBlankString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

/** True for a non-empty string of ASCII digits (e.g. "1000", "0010"). */
export function isAccountCode(value: unknown): value is string {
  return typeof value === 'string' && ACCOUNT_CODE_PATTERN.test(value);
}

export function isAccountType(value: unknown): value is AccountType {
  return ACCOUNT_TYPES.includes(value as AccountType);
}

export function isAccountStatus(value: unknown): value is AccountStatus {
  return ACCOUNT_STATUSES.includes(value as AccountStatus);
}

export function isSupportedAccountCurrency(value: unknown): value is string {
  return SUPPORTED_ACCOUNT_CURRENCIES.includes(value as string);
}

export function isCreateAccountInputField(
  field: string,
): field is keyof CreateAccountStateInput {
  return CREATE_ACCOUNT_INPUT_FIELDS.includes(
    field as keyof CreateAccountStateInput,
  );
}

export function isChangeableAccountField(
  field: string,
): field is keyof AccountStateChanges {
  return CHANGEABLE_ACCOUNT_FIELDS.includes(field as keyof AccountStateChanges);
}

/** The value given for a field, or the current one when it was omitted. */
function changedOrCurrent<T>(value: T | undefined, current: T): T {
  return value === undefined ? current : value;
}

/**
 * The current state with the given changes applied; nothing else moves.
 * Only an omitted (undefined) field keeps its value: an explicit null is
 * carried into the result, so validation rejects it.
 */
export function applyAccountStateChanges(
  current: AccountState,
  changes: AccountStateChanges,
): AccountState {
  return {
    ...current,
    name: changedOrCurrent(changes.name, current.name),
    description: changedOrCurrent(changes.description, current.description),
    status: changedOrCurrent(changes.status, current.status),
  };
}
