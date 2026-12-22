import { StockIdentity } from '../../types/stock-identity.type.js';
import { StockState } from '../../types/stock-state.type.js';
import { StockStatus } from '../../types/stock-status.enum.js';

/**
 * Stock State Derived Properties: reads values that are calculated from a
 * stock state, never stored in it. Each operation validates the state first.
 */
export abstract class StockStateDerivedPropertiesService {
  /**
   * Returns the immutable product and location identity of a stock state.
   * @throws InvalidStockStateError if the state is invalid.
   */
  abstract getStockIdentity(state: StockState): StockIdentity;

  /**
   * Calculates available quantity: physical minus reserved. Never negative.
   * @throws InvalidStockStateError if the state is invalid.
   */
  abstract getAvailableQuantity(state: StockState): number;

  /**
   * Derives the stock status from the state's quantities:
   * EMPTY, AVAILABLE, PARTIALLY_RESERVED or FULLY_RESERVED.
   * @throws InvalidStockStateError if the state is invalid.
   */
  abstract getStockStatus(state: StockState): StockStatus;
}
