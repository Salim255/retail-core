import { AccountState } from '../../account-state/types/account-state.type.js';
import { ACCOUNT_INFORMATION_FIELDS } from '../constants/account-manager.constants.js';
import { UpdateAccountInformationCommand } from '../types/update-account-information-command.type.js';
import { AccountStateChanges } from '../../account-state/types/account-state-changes.type.js';

/** True for a plain object (not null, not an array). */
export function isObject(value: unknown): value is object {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** True when every own property of the value is one of the fields. */
export function hasOnlyFields(
  value: object,
  fields: readonly string[],
): boolean {
  return Object.keys(value).every((key) => fields.includes(key));
}

/** True for a string with at least one non-whitespace character. */
export function isNonBlankString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

/** True when some value occurs more than once (exact, case-sensitive). */
export function hasDuplicateValues(values: readonly string[]): boolean {
  return new Set(values).size !== values.length;
}

/** True when some descriptive field was supplied (undefined = omitted). */
export function hasAccountInformation(
  command: UpdateAccountInformationCommand,
): boolean {
  return ACCOUNT_INFORMATION_FIELDS.some(
    (field) => command[field] !== undefined,
  );
}

/** The Account State changes for an information update. */
export function toAccountInformationChanges(
  command: UpdateAccountInformationCommand,
): AccountStateChanges {
  return { name: command.name, description: command.description };
}

/** The accounts matching a predicate, as a frozen list. */
export function selectAccounts(
  accounts: readonly AccountState[],
  matches: (account: AccountState) => boolean,
): readonly AccountState[] {
  return Object.freeze(accounts.filter(matches));
}
