import { SaleState } from '../../../sale-state/types/sale-state.type.js';

/**
 * Calculate Total Quantity: the total number of purchased units.
 *
 * Example: 2 milk + 3 bread + 1 coffee = 6 units; an empty sale has 0.
 */
export abstract class SalePricingTotalQuantityService {
  /** @throws InvalidSaleStateError if the sale is invalid. */
  abstract calculateTotalQuantity(sale: SaleState): number;
}
