import { StockChangeResult } from '../../inventory-stock-manager/types/stock-change-result.type.js';
import { ReservationResult } from '../../inventory-reservation/types/reservation-result.type.js';
import { StockIdentity } from '../../inventory-stock-state/types/stock-identity.type.js';
import { StockState } from '../../inventory-stock-state/types/stock-state.type.js';
import { StockMovementJournal } from '../types/stock-movement-journal.type.js';
import { InventoryMovementJournalService } from './inventory-movement-journal.interface.service.js';
import { MovementJournalCreationService } from './movement-journal-creation/movement-journal-creation.interface.service.js';
import { MovementJournalReconciliationService } from './movement-journal-reconciliation/movement-journal-reconciliation.interface.service.js';
import { ReservationFulfillmentRecordingService } from './reservation-fulfillment-recording/reservation-fulfillment-recording.interface.service.js';
import { StockChangeRecordingService } from './stock-change-recording/stock-change-recording.interface.service.js';

/** Public entry point: delegates each operation to its sub-service. */
export class InventoryMovementJournalServiceImpl extends InventoryMovementJournalService {
  constructor(
    private readonly journalCreation: MovementJournalCreationService,
    private readonly stockChangeRecording: StockChangeRecordingService,
    private readonly fulfillmentRecording: ReservationFulfillmentRecordingService,
    private readonly reconciliation: MovementJournalReconciliationService,
  ) {
    super();
  }

  createMovementJournal(
    identity: StockIdentity,
    openingPhysicalQuantity?: number,
  ): StockMovementJournal {
    return this.journalCreation.createMovementJournal(
      identity,
      openingPhysicalQuantity,
    );
  }

  recordStockChange(
    journal: StockMovementJournal,
    result: StockChangeResult,
  ): StockMovementJournal {
    return this.stockChangeRecording.recordStockChange(journal, result);
  }

  recordReservationFulfillment(
    journal: StockMovementJournal,
    result: ReservationResult,
  ): StockMovementJournal {
    return this.fulfillmentRecording.recordReservationFulfillment(
      journal,
      result,
    );
  }

  calculateJournaledPhysicalQuantity(journal: StockMovementJournal): number {
    return this.reconciliation.calculateJournaledPhysicalQuantity(journal);
  }

  isJournalReconciledWithStockState(
    journal: StockMovementJournal,
    state: StockState,
  ): boolean {
    return this.reconciliation.isJournalReconciledWithStockState(
      journal,
      state,
    );
  }
}
