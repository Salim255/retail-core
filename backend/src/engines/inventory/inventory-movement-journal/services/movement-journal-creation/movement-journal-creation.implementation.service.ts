import { StockIdentity } from '../../../inventory-stock-state/types/stock-identity.type.js';
import { StockMovementJournal } from '../../types/stock-movement-journal.type.js';
import { MovementValidationService } from '../movement-validation/movement-validation.interface.service.js';
import { MovementJournalCreationService } from './movement-journal-creation.interface.service.js';

export class MovementJournalCreationServiceImpl extends MovementJournalCreationService {
  constructor(private readonly movementValidation: MovementValidationService) {
    super();
  }

  createMovementJournal(
    identity: StockIdentity,
    openingPhysicalQuantity = 0,
  ): StockMovementJournal {
    const journal: StockMovementJournal = {
      productId: identity?.productId,
      locationId: identity?.locationId,
      openingPhysicalQuantity,
      entries: Object.freeze([]),
    };
    this.movementValidation.validateMovementJournal(journal);
    return Object.freeze(journal);
  }
}
