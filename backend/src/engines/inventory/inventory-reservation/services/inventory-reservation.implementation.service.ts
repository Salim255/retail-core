import { StockState } from '../../inventory-stock-state/types/stock-state.type.js';
import { Reservation } from '../types/reservation.type.js';
import { ReservationRequest } from '../types/reservation-request.type.js';
import { ReservationResult } from '../types/reservation-result.type.js';
import { InventoryReservationService } from './inventory-reservation.interface.service.js';
import { ReservationFulfillmentService } from './reservation-fulfillment/reservation-fulfillment.interface.service.js';
import { ReservationReleaseService } from './reservation-release/reservation-release.interface.service.js';
import { StockReservationService } from './stock-reservation/stock-reservation.interface.service.js';

/** Public entry point: delegates each operation to its sub-service. */
export class InventoryReservationServiceImpl extends InventoryReservationService {
  constructor(
    private readonly stockReservation: StockReservationService,
    private readonly reservationRelease: ReservationReleaseService,
    private readonly reservationFulfillment: ReservationFulfillmentService,
  ) {
    super();
  }

  reserveStock(
    state: StockState,
    request: ReservationRequest,
  ): ReservationResult {
    return this.stockReservation.reserveStock(state, request);
  }

  releaseReservation(
    state: StockState,
    reservation: Reservation,
  ): ReservationResult {
    return this.reservationRelease.releaseReservation(state, reservation);
  }

  fulfillReservation(
    state: StockState,
    reservation: Reservation,
  ): ReservationResult {
    return this.reservationFulfillment.fulfillReservation(state, reservation);
  }
}
