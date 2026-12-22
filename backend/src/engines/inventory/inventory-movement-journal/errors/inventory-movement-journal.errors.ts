import { MOVEMENT_JOURNAL_ERROR_MESSAGES } from '../constants/inventory-movement-journal.constants.js';
import { MovementJournalErrorCode } from '../types/inventory-movement-journal.types.js';

/** Thrown when a journal, or a movement recorded into it, breaks a rule. */
export class InvalidMovementJournalError extends Error {
  constructor(readonly code: MovementJournalErrorCode) {
    super(MOVEMENT_JOURNAL_ERROR_MESSAGES[code]);
    this.name = 'InvalidMovementJournalError';
  }
}
