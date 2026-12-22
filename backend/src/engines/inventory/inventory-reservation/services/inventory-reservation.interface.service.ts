import { StockState } from '../../inventory-stock-state/types/stock-state.type.js';
import { Reservation } from '../types/reservation.type.js';
import { ReservationRequest } from '../types/reservation-request.type.js';
import { ReservationResult } from '../types/reservation-result.type.js';

/**
 * Inventory Reservation: allocates available stock for a specific purpose
 * (e.g. an unpaid order) without removing it from physical stock, so it
 * cannot be allocated to anyone else.
 *
 * | Operation          | Physical | Reserved | Reservation becomes |
 * |--------------------|----------|----------|---------------------|
 * | reserveStock       | same     | + qty    | ACTIVE              |
 * | releaseReservation | same     | - qty    | RELEASED            |
 * | fulfillReservation | - qty    | - qty    | FULFILLED           |
 *
 * This is the public contract. Its work is split across focused
 * sub-services, one folder each:
 * - reservation-validation   checks requests and reservations
 * - stock-reservation        reserveStock
 * - reservation-release      releaseReservation
 * - reservation-fulfillment  fulfillReservation
 *
 * Release and fulfil act on a whole ACTIVE reservation that belongs to the
 * given stock state. Every operation returns new immutable objects and never
 * modifies its inputs.
 *
 * Not responsible for (handled elsewhere):
 * - storing reservations or generating reservation ids
 * - expiring reservations after a time limit
 * - physical stock changes without a reservation -> inventory-stock-manager
 * - recording the history of changes             -> inventory-movement-journal
 *
 * Every operation is synchronous, deterministic and framework-independent.
 */
export abstract class InventoryReservationService {
  /** @see StockReservationService.reserveStock */
  abstract reserveStock(
    state: StockState,
    request: ReservationRequest,
  ): ReservationResult;

  /** @see ReservationReleaseService.releaseReservation */
  abstract releaseReservation(
    state: StockState,
    reservation: Reservation,
  ): ReservationResult;

  /** @see ReservationFulfillmentService.fulfillReservation */
  abstract fulfillReservation(
    state: StockState,
    reservation: Reservation,
  ): ReservationResult;
}
