import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleSummary } from '../../types/sale-summary.type.js';

/**
 * Calculate Sale Summary: the complete monetary and quantitative summary
 * of a purchase, in one consistent result.
 *
 * Example:
 *   Sale SAL-001, store ST-001, EUR, OPEN
 *   Milk    2 x EUR 1.50   EUR 3.00
 *   Bread   3 x EUR 1.20   EUR 3.60
 *   Coffee  1 x EUR 5.50   EUR 5.50
 *   Distinct products 3, total quantity 6 units,
 *   total payable amount EUR 12.10
 */
export abstract class SalePricingSummaryService {
  /**
   * @returns the frozen summary; the sale is never modified.
   * @throws InvalidSaleStateError if the sale is invalid.
   */
  abstract calculateSaleSummary(sale: SaleState): SaleSummary;
}
