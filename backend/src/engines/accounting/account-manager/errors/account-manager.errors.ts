import { ACCOUNT_MANAGER_ERROR_MESSAGES } from '../constants/account-manager.constants.js';
import { AccountManagerErrorCode } from '../types/account-manager-error-code.enum.js';

/** Thrown when an account operation is not permitted in the chart of accounts. */
export class InvalidAccountManagementError extends Error {
  constructor(readonly code: AccountManagerErrorCode) {
    super(ACCOUNT_MANAGER_ERROR_MESSAGES[code]);
    this.name = 'InvalidAccountManagementError';
  }
}
