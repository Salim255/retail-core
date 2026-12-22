import { ACCOUNT_STATE_ERROR_MESSAGES } from '../constants/account-state.constants.js';
import { AccountStateErrorCode } from '../types/account-state-error-code.enum.js';

/** Thrown when an account state, or a change to one, breaks a rule. */
export class InvalidAccountStateError extends Error {
  constructor(readonly code: AccountStateErrorCode) {
    super(ACCOUNT_STATE_ERROR_MESSAGES[code]);
    this.name = 'InvalidAccountStateError';
  }
}
