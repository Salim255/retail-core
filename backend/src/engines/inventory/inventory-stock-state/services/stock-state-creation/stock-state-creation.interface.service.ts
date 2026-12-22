import { StockIdentity } from '../../types/stock-identity.type.js';
import { StockQuantities } from '../../types/stock-quantities.type.js';
import { StockState } from '../../types/stock-state.type.js';

/**
 * Stock State Creation: the only way to produce a stock state object.
 * Every state it returns is validated, frozen and built from known fields
 * only, so later changes to the inputs cannot affect it.
 */
export abstract class StockStateCreationService {
  /**
   * Creates a new validated, immutable stock state.
   * Quantities default to empty (zero physical, zero reserved).
   * @throws InvalidStockStateError if the identity or quantities are invalid.
   */
  abstract createStockState(
    identity: StockIdentity,
    quantities?: StockQuantities,
  ): StockState;
}
