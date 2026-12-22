import { MovementJournalErrorCode } from '../types/movement-journal-error-code.enum.js';

export const MOVEMENT_JOURNAL_ERROR_MESSAGES: Readonly<
  Record<MovementJournalErrorCode, string>
> = Object.freeze({
  [MovementJournalErrorCode.INVALID_JOURNAL]:
    'Movement journal must be an object with an entries list',
  [MovementJournalErrorCode.INVALID_PRODUCT_ID]:
    'Product id must be a non-empty, non-whitespace string',
  [MovementJournalErrorCode.INVALID_LOCATION_ID]:
    'Location id must be a non-empty, non-whitespace string',
  [MovementJournalErrorCode.INVALID_OPENING_QUANTITY]:
    'Opening physical quantity must be a non-negative safe integer',
  [MovementJournalErrorCode.BROKEN_MOVEMENT_CHAIN]:
    'Journal entries do not form an unbroken, consistent sequence',
  [MovementJournalErrorCode.INVALID_MOVEMENT]:
    'Movement must be a complete, successful stock change result',
  [MovementJournalErrorCode.INCONSISTENT_MOVEMENT]:
    'Movement quantities do not add up',
  [MovementJournalErrorCode.NOT_A_FULFILLMENT]:
    'Only FULFILLED reservations change physical stock',
  [MovementJournalErrorCode.MOVEMENT_STOCK_MISMATCH]:
    'Movement belongs to a different product or location than the journal',
  [MovementJournalErrorCode.MOVEMENT_OUT_OF_SEQUENCE]:
    'Movement does not start from the quantity where the journal ends',
});
