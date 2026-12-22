import { StockState } from '../../inventory-stock-state/types/stock-state.type.js';
import { Reservation } from './reservation.type.js';

/** The outcome of a reservation operation: new stock state and reservation. */
export interface ReservationResult {
  readonly state: StockState;
  readonly reservation: Reservation;
}
