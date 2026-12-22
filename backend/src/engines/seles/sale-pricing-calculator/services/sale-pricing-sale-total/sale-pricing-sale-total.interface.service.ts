import { SaleState } from '../../../sale-state/types/sale-state.type.js';

/**
 * Calculate Sale Total: the total monetary amount of the whole purchase,
 * i.e. what the customer must pay.
 *
 * Example: EUR 3.00 + EUR 3.60 + EUR 5.50 = EUR 12.10. Lines are summed
 * in whole cents, so the total is exact; an empty sale totals 0.
 */
export abstract class SalePricingSaleTotalService {
  /** @throws InvalidSaleStateError if the sale is invalid. */
  abstract calculateSaleTotal(sale: SaleState): number;
}
