import { StockChangeResult } from '../../../inventory-stock-manager/types/inventory-stock-manager.types.js';
import { StockMovementJournal } from '../../types/inventory-movement-journal.types.js';
import { appendMovementEntry } from '../../utils/inventory-movement-journal.utils.js';
import { MovementValidationService } from '../movement-validation/movement-validation.interface.service.js';
import { StockChangeRecordingService } from './stock-change-recording.interface.service.js';

export class StockChangeRecordingServiceImpl extends StockChangeRecordingService {
  constructor(private readonly movementValidation: MovementValidationService) {
    super();
  }

  recordStockChange(
    journal: StockMovementJournal,
    result: StockChangeResult,
  ): StockMovementJournal {
    this.movementValidation.validateMovementJournal(journal);
    this.movementValidation.validateStockChangeResult(result);

    const { state, change } = result;
    this.movementValidation.validateMovementContinuesJournal(
      journal,
      state,
      change.physicalQuantityBefore,
    );

    return appendMovementEntry(journal, {
      type: change.type,
      reason: change.reason,
      quantityDelta: change.quantityDelta,
      physicalQuantityBefore: change.physicalQuantityBefore,
      physicalQuantityAfter: change.physicalQuantityAfter,
      reference: null,
    });
  }
}
