import { InventoryStockStateService } from '../../../inventory-stock-state/services/inventory-stock-state.interface.service.js';
import { StockState } from '../../../inventory-stock-state/types/stock-state.type.js';
import { InvalidMovementJournalError } from '../../errors/inventory-movement-journal.errors.js';
import { MovementJournalErrorCode } from '../../types/movement-journal-error-code.enum.js';
import { StockMovementJournal } from '../../types/stock-movement-journal.type.js';
import { MovementValidationService } from '../movement-validation/movement-validation.interface.service.js';
import { MovementJournalReconciliationService } from './movement-journal-reconciliation.interface.service.js';

export class MovementJournalReconciliationServiceImpl extends MovementJournalReconciliationService {
  constructor(
    private readonly movementValidation: MovementValidationService,
    private readonly stockState: InventoryStockStateService,
  ) {
    super();
  }

  calculateJournaledPhysicalQuantity(journal: StockMovementJournal): number {
    this.movementValidation.validateMovementJournal(journal);
    return journal.entries.reduce(
      (quantity, entry) => quantity + entry.quantityDelta,
      journal.openingPhysicalQuantity,
    );
  }

  isJournalReconciledWithStockState(
    journal: StockMovementJournal,
    state: StockState,
  ): boolean {
    const journaledQuantity = this.calculateJournaledPhysicalQuantity(journal);
    this.stockState.validateStockState(state);
    if (
      state.productId !== journal.productId ||
      state.locationId !== journal.locationId
    ) {
      throw new InvalidMovementJournalError(
        MovementJournalErrorCode.MOVEMENT_STOCK_MISMATCH,
      );
    }
    return journaledQuantity === state.physicalQuantity;
  }
}
