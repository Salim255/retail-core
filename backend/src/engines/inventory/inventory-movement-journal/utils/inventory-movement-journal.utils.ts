import { StockMovementEntryInput } from '../types/stock-movement-entry-input.type.js';
import { StockMovementJournal } from '../types/stock-movement-journal.type.js';
import { deepFreeze } from '../../../../shared/utils/deep-freeze.utils.js';

/** True for strings with at least one non-whitespace character. */
export function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== '';
}

/** True for whole numbers from 0 up to the largest safe integer. */
export function isNonNegativeSafeInteger(value: unknown): value is number {
  return Number.isSafeInteger(value) && (value as number) >= 0;
}

/** The physical quantity where the journal currently ends. */
export function getJournalClosingQuantity(
  journal: StockMovementJournal,
): number {
  const lastEntry = journal.entries.at(-1);
  return lastEntry
    ? lastEntry.physicalQuantityAfter
    : journal.openingPhysicalQuantity;
}

/**
 * Returns a new frozen journal with `entry` appended as the next
 * sequence number. The given journal is never modified.
 */
export function appendMovementEntry(
  journal: StockMovementJournal,
  entry: StockMovementEntryInput,
): StockMovementJournal {
  const newEntry = Object.freeze({
    sequenceNumber: journal.entries.length + 1,
    ...entry,
  });
  return deepFreeze({
    productId: journal.productId,
    locationId: journal.locationId,
    openingPhysicalQuantity: journal.openingPhysicalQuantity,
    entries: [...journal.entries, newEntry],
  });
}
