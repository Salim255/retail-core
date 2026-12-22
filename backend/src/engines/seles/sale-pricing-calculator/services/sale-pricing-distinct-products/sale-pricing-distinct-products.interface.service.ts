import { SaleState } from '../../../sale-state/types/sale-state.type.js';

/**
 * Count Distinct Products: the number of different products included in
 * the purchase, whatever their quantities.
 *
 * Example: milk, bread and coffee = 3 distinct products, although 6 units
 * are purchased; an empty sale has 0.
 */
export abstract class SalePricingDistinctProductsService {
  /** @throws InvalidSaleStateError if the sale is invalid. */
  abstract countDistinctProducts(sale: SaleState): number;
}
