import { ReservationResult } from '../../../inventory-reservation/types/inventory-reservation.types.js';
import { StockMovementJournal } from '../../types/inventory-movement-journal.types.js';

/**
 * Reservation Fulfillment Recording: records the physical stock that left
 * the location when a reservation was fulfilled. Reserving and releasing
 * do not change physical stock, so they are never recorded.
 */
export abstract class ReservationFulfillmentRecordingService {
  /**
   * Appends an OUTGOING / RESERVATION_FULFILLMENT entry that references the
   * reservation id.
   * @returns a new frozen journal; the given journal is never modified.
   * @throws InvalidMovementJournalError if the journal or result is invalid,
   *   is not a fulfillment, belongs to another stock position, or does not
   *   continue the journal.
   * @throws InvalidStockStateError if the result's state is invalid.
   */
  abstract recordReservationFulfillment(
    journal: StockMovementJournal,
    result: ReservationResult,
  ): StockMovementJournal;
}
