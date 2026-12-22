import { StockChangeType } from '../../../inventory-stock-manager/types/stock-change-type.enum.js';
import { ReservationResult } from '../../../inventory-reservation/types/reservation-result.type.js';
import { ReservationMovementReason } from '../../types/reservation-movement-reason.enum.js';
import { StockMovementJournal } from '../../types/stock-movement-journal.type.js';
import { appendMovementEntry } from '../../utils/inventory-movement-journal.utils.js';
import { MovementValidationService } from '../movement-validation/movement-validation.interface.service.js';
import { ReservationFulfillmentRecordingService } from './reservation-fulfillment-recording.interface.service.js';

export class ReservationFulfillmentRecordingServiceImpl extends ReservationFulfillmentRecordingService {
  constructor(private readonly movementValidation: MovementValidationService) {
    super();
  }

  recordReservationFulfillment(
    journal: StockMovementJournal,
    result: ReservationResult,
  ): StockMovementJournal {
    this.movementValidation.validateMovementJournal(journal);
    this.movementValidation.validateReservationFulfillmentResult(result);

    const { state, reservation } = result;
    // Fulfillment removed exactly the reserved quantity from physical stock.
    const physicalQuantityBefore =
      state.physicalQuantity + reservation.quantity;
    this.movementValidation.validateMovementContinuesJournal(
      journal,
      state,
      physicalQuantityBefore,
    );

    return appendMovementEntry(journal, {
      type: StockChangeType.OUTGOING,
      reason: ReservationMovementReason.RESERVATION_FULFILLMENT,
      quantityDelta: -reservation.quantity,
      physicalQuantityBefore,
      physicalQuantityAfter: state.physicalQuantity,
      reference: reservation.reservationId,
    });
  }
}
