import { StockIdentity } from '../../inventory-stock-state/types/stock-identity.type.js';
import { ReservationStatus } from './reservation-status.enum.js';

/**
 * Stock held for one purpose at one stock position. Release and fulfil
 * act on a whole reservation, so one purpose can never consume or free
 * stock held for another.
 */
export interface Reservation extends StockIdentity {
  readonly reservationId: string;
  /** Units held (or, once closed, the units that were held). */
  readonly quantity: number;
  readonly status: ReservationStatus;
}
