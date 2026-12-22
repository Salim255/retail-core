import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleLineTotal } from '../../types/sale-line-total.type.js';

/**
 * Calculate Line Total: the monetary amount of one purchase line.
 *
 * Example: Milk, 2 x EUR 1.50 = EUR 3.00. The amount uses the unit price
 * captured in the sale, never the catalog's current price.
 */
export abstract class SalePricingLineTotalService {
  /**
   * @returns the line with its total, frozen.
   * @throws InvalidSaleStateError if the sale is invalid.
   * @throws InvalidSalePricingRequestError if the line is not in the sale.
   */
  abstract calculateLineTotal(
    sale: SaleState,
    saleItemId: string,
  ): SaleLineTotal;
}
