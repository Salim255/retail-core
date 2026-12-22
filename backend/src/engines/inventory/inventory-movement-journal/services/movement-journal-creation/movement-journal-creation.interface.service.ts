import { StockIdentity } from '../../../inventory-stock-state/types/stock-identity.type.js';
import { StockMovementJournal } from '../../types/stock-movement-journal.type.js';

/**
 * Movement Journal Creation: starts the history of one stock position from
 * an opening physical quantity, with no entries yet.
 */
export abstract class MovementJournalCreationService {
  /**
   * Creates a new, empty, frozen journal.
   * @param openingPhysicalQuantity where the history starts; defaults to 0.
   * @throws InvalidMovementJournalError if the identity or quantity is invalid.
   */
  abstract createMovementJournal(
    identity: StockIdentity,
    openingPhysicalQuantity?: number,
  ): StockMovementJournal;
}
