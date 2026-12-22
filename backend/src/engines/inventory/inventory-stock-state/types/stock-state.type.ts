import { StockIdentity } from './stock-identity.type.js';
import { StockQuantities } from './stock-quantities.type.js';

/**
 * The current inventory state of one product at one location.
 * Available quantity and status are derived from it, never stored.
 */
export interface StockState extends StockIdentity, StockQuantities {}
