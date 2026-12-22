import { StockIdentity } from '../../inventory-stock-state/types/stock-identity.type.js';
import { StockMovementEntry } from './stock-movement-entry.type.js';

/**
 * The physical stock history of one product at one location: an opening
 * quantity followed by every recorded movement, in order. Each entry
 * starts where the previous one ended, so the entries always explain how
 * the opening quantity became the current one.
 */
export interface StockMovementJournal extends StockIdentity {
  readonly openingPhysicalQuantity: number;
  readonly entries: readonly StockMovementEntry[];
}
