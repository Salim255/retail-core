import { StockChangeReason } from '../../inventory-stock-manager/types/stock-change-reason.enum.js';
import { ReservationMovementReason } from './reservation-movement-reason.enum.js';

/** Every business reason a physical stock movement can have. */
export type StockMovementReason = StockChangeReason | ReservationMovementReason;
