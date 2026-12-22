import { AccountBalanceSide } from '../types/account-balance-side.type.js';
import { AccountStateChanges } from '../types/account-state-changes.type.js';
import { AccountStateErrorCode } from '../types/account-state-error-code.enum.js';
import { AccountState } from '../types/account-state.type.js';
import { AccountStatus } from '../types/account-status.type.js';
import { AccountType } from '../types/account-type.type.js';
import { CreateAccountStateInput } from '../types/create-account-state-input.type.js';

/** The five supported classifications (AS-09); no contra accounts. */
export const ACCOUNT_TYPES: readonly AccountType[] = Object.freeze([
  'ASSET',
  'LIABILITY',
  'EQUITY',
  'REVENUE',
  'EXPENSE',
]);

export const ACCOUNT_STATUSES: readonly AccountStatus[] = Object.freeze([
  'ACTIVE',
  'INACTIVE',
  'ARCHIVED',
]);

/** Every new account starts ACTIVE (AS-14). */
export const INITIAL_ACCOUNT_STATUS: AccountStatus = 'ACTIVE';

/** Terminal: an archived account is never modified again (AS-15). */
export const ARCHIVED_ACCOUNT_STATUS: AccountStatus = 'ARCHIVED';

/** One accounting book, in EUR (ASI-06). */
export const DEFAULT_ACCOUNT_CURRENCY = 'EUR';

export const SUPPORTED_ACCOUNT_CURRENCIES: readonly string[] = Object.freeze([
  DEFAULT_ACCOUNT_CURRENCY,
]);

/** The description of an account created without one. */
export const DEFAULT_ACCOUNT_DESCRIPTION = '';

/** ASCII digits only (AS-05): no sign, space or letter; zeros kept. */
export const ACCOUNT_CODE_PATTERN = /^[0-9]+$/;

/**
 * The normal balance side follows from the type (AS-12): it is never
 * stored, so an ASSET can never be configured credit-normal.
 *
 *   Type       Normal  Debit     Credit
 *   ASSET      DEBIT   increase  decrease
 *   LIABILITY  CREDIT  decrease  increase
 *   EQUITY     CREDIT  decrease  increase
 *   REVENUE    CREDIT  decrease  increase
 *   EXPENSE    DEBIT   increase  decrease
 *
 * It is the expected orientation, not a restriction: any account can
 * receive entries on both sides.
 */
export const NORMAL_BALANCE_SIDE: Readonly<
  Record<AccountType, AccountBalanceSide>
> = Object.freeze({
  ASSET: 'DEBIT',
  LIABILITY: 'CREDIT',
  EQUITY: 'CREDIT',
  REVENUE: 'CREDIT',
  EXPENSE: 'DEBIT',
});

/** The only properties a creation input may carry. */
export const CREATE_ACCOUNT_INPUT_FIELDS: readonly (keyof CreateAccountStateInput)[] =
  Object.freeze(['accountId', 'code', 'name', 'description', 'type']);

/** Assigned on creation, never chosen: the rule supplying each breaks. */
export const SYSTEM_ASSIGNED_ACCOUNT_FIELDS: Readonly<
  Partial<Record<keyof AccountState, AccountStateErrorCode>>
> = Object.freeze({
  currency: AccountStateErrorCode.INITIAL_CURRENCY_NOT_ALLOWED,
  status: AccountStateErrorCode.INITIAL_STATUS_NOT_ALLOWED,
});

/** The only properties a transition may change. */
export const CHANGEABLE_ACCOUNT_FIELDS: readonly (keyof AccountStateChanges)[] =
  Object.freeze(['name', 'description', 'status']);

/** The permanent fields, and the rule a change to each would break. */
export const IMMUTABLE_ACCOUNT_FIELDS: Readonly<
  Partial<Record<keyof AccountState, AccountStateErrorCode>>
> = Object.freeze({
  accountId: AccountStateErrorCode.ACCOUNT_ID_CHANGE_NOT_ALLOWED,
  code: AccountStateErrorCode.ACCOUNT_CODE_CHANGE_NOT_ALLOWED,
  type: AccountStateErrorCode.ACCOUNT_TYPE_CHANGE_NOT_ALLOWED,
  currency: AccountStateErrorCode.CURRENCY_CHANGE_NOT_ALLOWED,
});

export const ACCOUNT_STATE_ERROR_MESSAGES: Readonly<
  Record<AccountStateErrorCode, string>
> = Object.freeze({
  [AccountStateErrorCode.INVALID_ACCOUNT_STATE]:
    'Account state must be an object',
  [AccountStateErrorCode.INVALID_ACCOUNT_ID]:
    'Account id must be a non-blank string',
  [AccountStateErrorCode.INVALID_ACCOUNT_CODE]:
    'Account code must be a non-empty string of ASCII digits',
  [AccountStateErrorCode.INVALID_ACCOUNT_NAME]:
    'Account name must be a non-blank string',
  [AccountStateErrorCode.INVALID_ACCOUNT_DESCRIPTION]:
    'Account description must be a string',
  [AccountStateErrorCode.INVALID_ACCOUNT_TYPE]: `Account type must be one of ${ACCOUNT_TYPES.join(', ')}`,
  [AccountStateErrorCode.UNSUPPORTED_CURRENCY]: `Accounts are kept in ${SUPPORTED_ACCOUNT_CURRENCIES.join(', ')}`,
  [AccountStateErrorCode.INVALID_ACCOUNT_STATUS]: `Account status must be one of ${ACCOUNT_STATUSES.join(', ')}`,
  [AccountStateErrorCode.INVALID_ACCOUNT_INPUT]:
    'Account input must be an object',
  [AccountStateErrorCode.INITIAL_CURRENCY_NOT_ALLOWED]:
    'The account currency is assigned, not chosen',
  [AccountStateErrorCode.INITIAL_STATUS_NOT_ALLOWED]:
    'Every new account starts ACTIVE; its status is not chosen',
  [AccountStateErrorCode.UNEXPECTED_INPUT_PROPERTY]: `Account input may only contain ${CREATE_ACCOUNT_INPUT_FIELDS.join(', ')}`,
  [AccountStateErrorCode.INVALID_ACCOUNT_CHANGES]:
    'Account changes must be an object',
  [AccountStateErrorCode.ACCOUNT_ID_CHANGE_NOT_ALLOWED]:
    'An account id never changes',
  [AccountStateErrorCode.ACCOUNT_CODE_CHANGE_NOT_ALLOWED]:
    'An account code never changes',
  [AccountStateErrorCode.ACCOUNT_TYPE_CHANGE_NOT_ALLOWED]:
    'An account type never changes',
  [AccountStateErrorCode.CURRENCY_CHANGE_NOT_ALLOWED]:
    'An account currency never changes',
  [AccountStateErrorCode.UNEXPECTED_CHANGE_PROPERTY]: `Account changes may only contain ${CHANGEABLE_ACCOUNT_FIELDS.join(', ')}`,
  [AccountStateErrorCode.ARCHIVED_ACCOUNT_CHANGE_NOT_ALLOWED]:
    'An archived account can never be modified',
});
