import { InventoryAvailabilityService } from '../../../inventory-availability/services/inventory-availability.interface.service.js';
import { StockStateTransitionService } from '../../../inventory-stock-state/services/stock-state-transition/stock-state-transition.interface.service.js';
import { StockState } from '../../../inventory-stock-state/types/stock-state.type.js';
import { InvalidReservationError } from '../../errors/inventory-reservation.errors.js';
import { ReservationErrorCode } from '../../types/reservation-error-code.enum.js';
import { ReservationRequest } from '../../types/reservation-request.type.js';
import { ReservationResult } from '../../types/reservation-result.type.js';
import { ReservationStatus } from '../../types/reservation-status.enum.js';
import { buildReservationResult } from '../../utils/inventory-reservation.utils.js';
import { ReservationValidationService } from '../reservation-validation/reservation-validation.interface.service.js';
import { StockReservationService } from './stock-reservation.interface.service.js';

export class StockReservationServiceImpl extends StockReservationService {
  constructor(
    private readonly reservationValidation: ReservationValidationService,
    private readonly availability: InventoryAvailabilityService,
    private readonly stockStateTransition: StockStateTransitionService,
  ) {
    super();
  }

  reserveStock(
    state: StockState,
    request: ReservationRequest,
  ): ReservationResult {
    this.reservationValidation.validateReservationRequest(request);
    // Validates the state, then compares available stock to the request.
    if (!this.availability.hasSufficientStock(state, request.quantity)) {
      throw new InvalidReservationError(
        ReservationErrorCode.INSUFFICIENT_AVAILABLE_STOCK,
      );
    }

    const next = this.stockStateTransition.transitionStockState(state, {
      physicalQuantity: state.physicalQuantity,
      reservedQuantity: state.reservedQuantity + request.quantity,
    });
    return buildReservationResult(
      next,
      request.reservationId,
      request.quantity,
      ReservationStatus.ACTIVE,
    );
  }
}
