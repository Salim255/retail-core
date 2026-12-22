import { StockState } from '../../../inventory-stock-state/types/inventory-stock-state.types.js';
import { StockMovementJournal } from '../../types/inventory-movement-journal.types.js';

/**
 * Movement Journal Reconciliation: replays the history and compares it to
 * the current Stock State, answering "does the history explain what we have?".
 */
export abstract class MovementJournalReconciliationService {
  /**
   * Replays the journal: opening quantity plus every entry's delta.
   * @throws InvalidMovementJournalError if the journal is invalid.
   */
  abstract calculateJournaledPhysicalQuantity(
    journal: StockMovementJournal,
  ): number;

  /**
   * True if the replayed quantity equals the state's physical quantity.
   * @throws InvalidMovementJournalError if the journal is invalid or belongs
   *   to another stock position.
   * @throws InvalidStockStateError if the state is invalid.
   */
  abstract isJournalReconciledWithStockState(
    journal: StockMovementJournal,
    state: StockState,
  ): boolean;
}
