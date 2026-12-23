import { AccountStatus } from '../../account-state/types/account-status.type.js';
import { AccountArchivalAssessment } from '../types/account-archival-assessment.type.js';
import { AccountCommand } from '../types/account-command.type.js';
import { AccountManagerErrorCode } from '../types/account-manager-error-code.enum.js';
import { CreateAccountCommand } from '../types/create-account-command.type.js';
import { UpdateAccountInformationCommand } from '../types/update-account-information-command.type.js';

/**
 * The structural account lifecycle (ACI-07):
 *
 *   from \ to  ACTIVE     INACTIVE   ARCHIVED
 *   ACTIVE      -          permitted  -
 *   INACTIVE    permitted  -          permitted*
 *   ARCHIVED    -          -          -
 *
 * *Archival also needs a trusted archival assessment. No same-status
 * transition; ARCHIVED is terminal (ACI-08).
 */
export const ALLOWED_ACCOUNT_TRANSITIONS: Readonly<
  Record<AccountStatus, readonly AccountStatus[]>
> = Object.freeze({
  ACTIVE: Object.freeze(['INACTIVE'] as const),
  INACTIVE: Object.freeze(['ACTIVE', 'ARCHIVED'] as const),
  ARCHIVED: Object.freeze([] as const),
});

/** The status each lifecycle operation moves an account to. */
export const DEACTIVATED_ACCOUNT_STATUS: AccountStatus = 'INACTIVE'; // AM-22
export const REACTIVATED_ACCOUNT_STATUS: AccountStatus = 'ACTIVE'; // AM-27
export const ARCHIVED_ACCOUNT_STATUS: AccountStatus = 'ARCHIVED'; // AM-36

/**
 * The only status that may receive new postings (account level only):
 *
 *   Status    Read history  Modify description  New postings
 *   ACTIVE    yes           yes                 yes
 *   INACTIVE  yes           yes                 no
 *   ARCHIVED  yes           no                  no
 */
export const POSTABLE_ACCOUNT_STATUS: AccountStatus = 'ACTIVE';

/** An account may be archived only with exactly this balance (AM-34). */
export const ARCHIVABLE_ACCOUNT_BALANCE = 0;

export const CREATE_ACCOUNT_COMMAND_FIELDS: readonly (keyof CreateAccountCommand)[] =
  Object.freeze(['accountId', 'code', 'name', 'description', 'type']);

export const UPDATE_ACCOUNT_INFORMATION_COMMAND_FIELDS: readonly (keyof UpdateAccountInformationCommand)[] =
  Object.freeze(['accountId', 'name', 'description']);

/** The descriptive fields; at least one must be supplied (AM-14). */
export const ACCOUNT_INFORMATION_FIELDS: readonly (keyof UpdateAccountInformationCommand)[] =
  Object.freeze(['name', 'description']);

/** Deactivate, reactivate and archive commands carry only the identity. */
export const ACCOUNT_LIFECYCLE_COMMAND_FIELDS: readonly (keyof AccountCommand)[] =
  Object.freeze(['accountId']);

export const ACCOUNT_ARCHIVAL_ASSESSMENT_FIELDS: readonly (keyof AccountArchivalAssessment)[] =
  Object.freeze([
    'accountId',
    'currency',
    'balance',
    'hasOutstandingReferences',
  ]);

export const ACCOUNT_MANAGER_ERROR_MESSAGES: Readonly<
  Record<AccountManagerErrorCode, string>
> = Object.freeze({
  [AccountManagerErrorCode.INVALID_ACCOUNT_COLLECTION]:
    'The chart of accounts must be a list of accounts',
  [AccountManagerErrorCode.ACCOUNT_COLLECTION_INTEGRITY_VIOLATION]:
    'The chart of accounts holds two accounts with the same id or code',
  [AccountManagerErrorCode.INVALID_ACCOUNT_COMMAND]:
    'Account command must be an object',
  [AccountManagerErrorCode.UNEXPECTED_COMMAND_PROPERTY]:
    'Account command contains an unsupported property',
  [AccountManagerErrorCode.ACCOUNT_ID_MISMATCH]:
    'The command does not refer to this account',
  [AccountManagerErrorCode.INVALID_ACCOUNT_IDENTIFIERS]:
    'Account identifiers must be an object',
  [AccountManagerErrorCode.DUPLICATE_ACCOUNT_ID]:
    'An account with this id already exists; ids are never reused',
  [AccountManagerErrorCode.DUPLICATE_ACCOUNT_CODE]:
    'An account with this code already exists; codes are never reused',
  [AccountManagerErrorCode.ARCHIVED_ACCOUNT_MODIFICATION_NOT_ALLOWED]:
    'An archived account can never be modified',
  [AccountManagerErrorCode.EMPTY_ACCOUNT_INFORMATION_UPDATE]: `An information update must supply ${ACCOUNT_INFORMATION_FIELDS.join(' or ')}`,
  [AccountManagerErrorCode.ACCOUNT_TRANSITION_NOT_ALLOWED]:
    'The account lifecycle does not allow this transition',
  [AccountManagerErrorCode.INVALID_ARCHIVAL_ASSESSMENT]: `A trusted archival assessment with ${ACCOUNT_ARCHIVAL_ASSESSMENT_FIELDS.join(', ')} is required`,
  [AccountManagerErrorCode.ARCHIVAL_ASSESSMENT_ACCOUNT_MISMATCH]:
    'The archival assessment belongs to another account',
  [AccountManagerErrorCode.ARCHIVAL_ASSESSMENT_CURRENCY_MISMATCH]:
    'The archival assessment currency differs from the account currency',
  [AccountManagerErrorCode.NONZERO_ACCOUNT_BALANCE]:
    'Only an account with a zero balance can be archived',
  [AccountManagerErrorCode.OUTSTANDING_ACCOUNT_REFERENCES]:
    'Outstanding obligations or pending operations still need this account',
  [AccountManagerErrorCode.ACCOUNT_NOT_POSTABLE]:
    'Only an ACTIVE account can receive new postings',
});
