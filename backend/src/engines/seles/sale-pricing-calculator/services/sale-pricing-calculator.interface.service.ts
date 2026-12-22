import { SaleState } from '../../sale-state/types/sale-state.type.js';
import { SaleLineTotal } from '../types/sale-line-total.type.js';
import { SaleSummary } from '../types/sale-summary.type.js';

/**
 * Sale Pricing Calculator: calculates the monetary value of a customer
 * purchase from its current Sale State. A read-only component: it
 * calculates, it never modifies Sale State.
 *
 * It answers:
 * - What is the total amount of each purchase line?  -> calculateLineTotal
 * - What is the total amount the customer must pay?  -> calculateSaleTotal
 * - How many units is the customer purchasing?       -> calculateTotalQuantity
 * - How many distinct products are included?         -> countDistinctProducts
 * - All of it at once                                -> calculateSaleSummary
 *
 * Everything comes from the sale itself: lines hold the unit price
 * captured when the product was added. It never reads the Product Catalog
 * or Inventory.
 *
 * Catalog Pricing Manager vs Sale Pricing Calculator:
 *
 *   Catalog Pricing Manager (Product Catalog)   Sale Pricing Calculator (Sales)
 *   how much a product costs                    how much a purchase costs
 *   e.g. milk selling price EUR 1.50            e.g. 3 units of milk EUR 4.50
 *   state-changing                              read-only
 *
 * This is the public contract. Its work is split across focused
 * sub-services, one folder each:
 * - sale-pricing-invariants         the sale is valid; a requested line exists
 * - sale-pricing-line-total         calculateLineTotal
 * - sale-pricing-sale-total         calculateSaleTotal
 * - sale-pricing-total-quantity     calculateTotalQuantity
 * - sale-pricing-distinct-products  countDistinctProducts
 * - sale-pricing-summary            calculateSaleSummary
 *
 * Amounts are summed in whole minor units (cents), so totals are exact.
 * Any sale status can be priced. Taxes, discounts and payments are not
 * part of it (yet).
 *
 * Every operation is synchronous, deterministic and framework-independent.
 */
export abstract class SalePricingCalculatorService {
  /** @see SalePricingLineTotalService.calculateLineTotal */
  abstract calculateLineTotal(
    sale: SaleState,
    saleItemId: string,
  ): SaleLineTotal;

  /** @see SalePricingSaleTotalService.calculateSaleTotal */
  abstract calculateSaleTotal(sale: SaleState): number;

  /** @see SalePricingTotalQuantityService.calculateTotalQuantity */
  abstract calculateTotalQuantity(sale: SaleState): number;

  /** @see SalePricingDistinctProductsService.countDistinctProducts */
  abstract countDistinctProducts(sale: SaleState): number;

  /** @see SalePricingSummaryService.calculateSaleSummary */
  abstract calculateSaleSummary(sale: SaleState): SaleSummary;
}
