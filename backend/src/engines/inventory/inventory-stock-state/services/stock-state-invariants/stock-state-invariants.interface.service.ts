import { StockState } from '../../types/inventory-stock-state.types.js';

/**
 * Stock State Invariants: the single place where stock state invariants
 * are enforced. Every other stock state service relies on it.
 *
 * Invariants:
 * - product id and location id are non-empty, non-whitespace strings
 * - physical and reserved quantities are non-negative safe integers
 * - reserved quantity never exceeds physical quantity
 *
 * Invalid values are rejected, never trimmed, rounded or clamped.
 */
export abstract class StockStateInvariantsService {
  /**
   * Verifies that a stock state satisfies every invariant.
   * @throws InvalidStockStateError naming the first violated invariant.
   */
  abstract validateStockState(state: StockState): void;
}
