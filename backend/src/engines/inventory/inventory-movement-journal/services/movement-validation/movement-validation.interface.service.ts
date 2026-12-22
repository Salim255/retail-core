import { StockChangeResult } from '../../../inventory-stock-manager/types/inventory-stock-manager.types.js';
import { ReservationResult } from '../../../inventory-reservation/types/inventory-reservation.types.js';
import { StockIdentity } from '../../../inventory-stock-state/types/inventory-stock-state.types.js';
import { StockMovementJournal } from '../../types/inventory-movement-journal.types.js';

/**
 * Movement Validation: the single place where journal rules are enforced.
 *
 * - A journal has a valid identity, opening quantity and an unbroken chain
 *   of entries (sequence 1..n, each starting where the previous ended).
 * - A movement is a complete, successful result whose quantities add up.
 * - A movement belongs to the journal's stock position and starts exactly
 *   where the journal ends, so the history never has gaps.
 */
export abstract class MovementValidationService {
  /**
   * Checks a journal's identity, opening quantity and entry chain, in that order.
   * @throws InvalidMovementJournalError naming the first violated rule.
   */
  abstract validateMovementJournal(journal: StockMovementJournal): void;

  /**
   * Checks a stock manager result: shape, valid state, reason allowed for
   * its type, and quantities that add up.
   * @throws InvalidMovementJournalError if the result is unusable.
   * @throws InvalidStockStateError if its state is invalid.
   */
  abstract validateStockChangeResult(result: StockChangeResult): void;

  /**
   * Checks a reservation result: shape, valid state, and FULFILLED status
   * (only fulfillment changes physical stock).
   * @throws InvalidMovementJournalError if the result is unusable or not a fulfillment.
   * @throws InvalidStockStateError if its state is invalid.
   */
  abstract validateReservationFulfillmentResult(
    result: ReservationResult,
  ): void;

  /**
   * Checks that a movement belongs to the journal's stock position and
   * starts from the quantity where the journal ends.
   * @throws InvalidMovementJournalError on a mismatch or a gap.
   */
  abstract validateMovementContinuesJournal(
    journal: StockMovementJournal,
    movementIdentity: StockIdentity,
    physicalQuantityBefore: number,
  ): void;
}
