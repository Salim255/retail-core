import { StockChangeResult } from '../../inventory-stock-manager/types/inventory-stock-manager.types.js';
import { ReservationResult } from '../../inventory-reservation/types/inventory-reservation.types.js';
import {
  StockIdentity,
  StockState,
} from '../../inventory-stock-state/types/inventory-stock-state.types.js';
import { StockMovementJournal } from '../types/inventory-movement-journal.types.js';

/**
 * Inventory Movement Journal: records every successful physical stock
 * change and the business reason behind it, so the current quantity can
 * always be explained. Example: opening 100 laptops, +50 PURCHASE_RECEIPT,
 * -10 SALE -> 140.
 *
 * It only accepts results of successful operations (Stock Manager changes
 * and reservation fulfillments), so failed attempts are never recorded.
 * Reserving and releasing do not change physical stock and are not recorded.
 *
 * This is the public contract. Its work is split across focused
 * sub-services, one folder each:
 * - movement-validation                journal and movement rules
 * - movement-journal-creation          starts a journal
 * - stock-change-recording             records Stock Manager changes
 * - reservation-fulfillment-recording  records fulfilled reservations
 * - movement-journal-reconciliation    replays and checks against the state
 *
 * Journals are immutable values: recording returns a new journal and never
 * modifies the old one. Entries are ordered by sequence number; there are
 * no timestamps, so identical inputs give identical journals.
 *
 * Not responsible for: storing journals, adding timestamps or users,
 * querying across stock positions, or changing stock.
 *
 * Every operation is synchronous, deterministic and framework-independent.
 */
export abstract class InventoryMovementJournalService {
  /** @see MovementJournalCreationService.createMovementJournal */
  abstract createMovementJournal(
    identity: StockIdentity,
    openingPhysicalQuantity?: number,
  ): StockMovementJournal;

  /** @see StockChangeRecordingService.recordStockChange */
  abstract recordStockChange(
    journal: StockMovementJournal,
    result: StockChangeResult,
  ): StockMovementJournal;

  /** @see ReservationFulfillmentRecordingService.recordReservationFulfillment */
  abstract recordReservationFulfillment(
    journal: StockMovementJournal,
    result: ReservationResult,
  ): StockMovementJournal;

  /** @see MovementJournalReconciliationService.calculateJournaledPhysicalQuantity */
  abstract calculateJournaledPhysicalQuantity(
    journal: StockMovementJournal,
  ): number;

  /** @see MovementJournalReconciliationService.isJournalReconciledWithStockState */
  abstract isJournalReconciledWithStockState(
    journal: StockMovementJournal,
    state: StockState,
  ): boolean;
}
