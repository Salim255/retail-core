import { StockChangeResult } from '../../../inventory-stock-manager/types/inventory-stock-manager.types.js';
import { StockMovementJournal } from '../../types/inventory-movement-journal.types.js';

/**
 * Stock Change Recording: records a successful Stock Manager change
 * (receiving, removal or adjustment) with its type and business reason.
 */
export abstract class StockChangeRecordingService {
  /**
   * Appends the change as the journal's next entry.
   * @returns a new frozen journal; the given journal is never modified.
   * @throws InvalidMovementJournalError if the journal or result is invalid,
   *   belongs to another stock position, or does not continue the journal.
   * @throws InvalidStockStateError if the result's state is invalid.
   */
  abstract recordStockChange(
    journal: StockMovementJournal,
    result: StockChangeResult,
  ): StockMovementJournal;
}
