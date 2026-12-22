import { StockState } from '../../../inventory-stock-state/types/stock-state.type.js';
import { InvalidReservationError } from '../../errors/inventory-reservation.errors.js';
import { Reservation } from '../../types/reservation.type.js';
import { ReservationErrorCode } from '../../types/reservation-error-code.enum.js';
import { ReservationRequest } from '../../types/reservation-request.type.js';
import { ReservationStatus } from '../../types/reservation-status.enum.js';
import {
  isNonEmptyString,
  isPositiveSafeInteger,
} from '../../utils/inventory-reservation.utils.js';
import { ReservationValidationService } from './reservation-validation.interface.service.js';

export class ReservationValidationServiceImpl extends ReservationValidationService {
  validateReservationRequest(request: ReservationRequest): void {
    this.assertIsObject(request, ReservationErrorCode.INVALID_REQUEST);
    this.assertValidReservationId(request.reservationId);
    this.assertValidQuantity(request.quantity);
  }

  validateActiveReservation(reservation: Reservation): void {
    this.assertIsObject(reservation, ReservationErrorCode.INVALID_RESERVATION);
    this.assertValidReservationId(reservation.reservationId);
    this.assertValidQuantity(reservation.quantity);
    if (reservation.status !== ReservationStatus.ACTIVE) {
      throw new InvalidReservationError(
        ReservationErrorCode.RESERVATION_NOT_ACTIVE,
      );
    }
  }

  validateReservationMatchesStock(
    reservation: Reservation,
    state: StockState,
  ): void {
    if (
      reservation.productId !== state.productId ||
      reservation.locationId !== state.locationId
    ) {
      throw new InvalidReservationError(
        ReservationErrorCode.RESERVATION_STOCK_MISMATCH,
      );
    }
    if (reservation.quantity > state.reservedQuantity) {
      throw new InvalidReservationError(
        ReservationErrorCode.RESERVATION_EXCEEDS_RESERVED_STOCK,
      );
    }
  }

  private assertIsObject(
    value: unknown,
    errorCode: ReservationErrorCode,
  ): void {
    if (typeof value !== 'object' || value === null) {
      throw new InvalidReservationError(errorCode);
    }
  }

  private assertValidReservationId(reservationId: string): void {
    if (!isNonEmptyString(reservationId)) {
      throw new InvalidReservationError(
        ReservationErrorCode.INVALID_RESERVATION_ID,
      );
    }
  }

  private assertValidQuantity(quantity: number): void {
    if (!isPositiveSafeInteger(quantity)) {
      throw new InvalidReservationError(ReservationErrorCode.INVALID_QUANTITY);
    }
  }
}
