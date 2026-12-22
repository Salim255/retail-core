import { StockMovementEntry } from './stock-movement-entry.type.js';

/** An entry before it is given its sequence number. */
export type StockMovementEntryInput = Omit<
  StockMovementEntry,
  'sequenceNumber'
>;
