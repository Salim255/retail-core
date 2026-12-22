import { StockState } from '../../inventory-stock-state/types/inventory-stock-state.types.js';
import {
  Reservation,
  ReservationResult,
  ReservationStatus,
} from '../types/inventory-reservation.types.js';

/** True for strings with at least one non-whitespace character. */
export function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== '';
}

/** True for whole numbers from 1 up to the largest safe integer. */
export function isPositiveSafeInteger(value: unknown): value is number {
  return Number.isSafeInteger(value) && (value as number) > 0;
}

/**
 * Builds the frozen result of a reservation operation. The reservation's
 * identity always comes from the stock state it applies to.
 */
export function buildReservationResult(
  state: StockState,
  reservationId: string,
  quantity: number,
  status: ReservationStatus,
): ReservationResult {
  const reservation: Reservation = Object.freeze({
    reservationId,
    productId: state.productId,
    locationId: state.locationId,
    quantity,
    status,
  });
  return Object.freeze({ state, reservation });
}
