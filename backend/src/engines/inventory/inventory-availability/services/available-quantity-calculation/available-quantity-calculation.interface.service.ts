import { StockState } from '../../../inventory-stock-state/types/inventory-stock-state.types.js';

/**
 * Available Quantity Calculation: answers "how much stock is available?".
 * Available means physically present and not reserved. The formula itself
 * is owned by the Stock State, so it is defined in exactly one place.
 */
export abstract class AvailableQuantityCalculationService {
  /**
   * Returns physical minus reserved quantity. Never negative.
   * @throws InvalidStockStateError if the state is invalid.
   */
  abstract calculateAvailableQuantity(state: StockState): number;
}
