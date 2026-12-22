import { InventoryStockStateService } from '../../../inventory-stock-state/services/inventory-stock-state.interface.service.js';
import { StockStateTransitionService } from '../../../inventory-stock-state/services/stock-state-transition/stock-state-transition.interface.service.js';
import { StockState } from '../../../inventory-stock-state/types/stock-state.type.js';
import { Reservation } from '../../types/reservation.type.js';
import { ReservationResult } from '../../types/reservation-result.type.js';
import { ReservationStatus } from '../../types/reservation-status.enum.js';
import { buildReservationResult } from '../../utils/inventory-reservation.utils.js';
import { ReservationValidationService } from '../reservation-validation/reservation-validation.interface.service.js';
import { ReservationFulfillmentService } from './reservation-fulfillment.interface.service.js';

export class ReservationFulfillmentServiceImpl extends ReservationFulfillmentService {
  constructor(
    private readonly reservationValidation: ReservationValidationService,
    private readonly stockState: InventoryStockStateService,
    private readonly stockStateTransition: StockStateTransitionService,
  ) {
    super();
  }

  fulfillReservation(
    state: StockState,
    reservation: Reservation,
  ): ReservationResult {
    this.reservationValidation.validateActiveReservation(reservation);
    this.stockState.validateStockState(state);
    this.reservationValidation.validateReservationMatchesStock(
      reservation,
      state,
    );

    const next = this.stockStateTransition.transitionStockState(state, {
      physicalQuantity: state.physicalQuantity - reservation.quantity,
      reservedQuantity: state.reservedQuantity - reservation.quantity,
    });
    return buildReservationResult(
      next,
      reservation.reservationId,
      reservation.quantity,
      ReservationStatus.FULFILLED,
    );
  }
}
