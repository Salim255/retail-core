import { MOVEMENT_JOURNAL_ERROR_MESSAGES } from '../constants/inventory-movement-journal.constants.js';
import { MovementJournalErrorCode } from '../types/movement-journal-error-code.enum.js';

/** Thrown when a journal, or a movement recorded into it, breaks a rule. */
export class InvalidMovementJournalError extends Error {
  constructor(readonly code: MovementJournalErrorCode) {
    super(MOVEMENT_JOURNAL_ERROR_MESSAGES[code]);
    this.name = 'InvalidMovementJournalError';
  }
}
