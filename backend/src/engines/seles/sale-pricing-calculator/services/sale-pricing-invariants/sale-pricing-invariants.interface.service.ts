import { SaleItemState } from '../../../sale-state/types/sale-item-state.type.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';

/**
 * Sale Pricing Invariants: the single place where pricing request rules
 * are enforced, before anything is calculated.
 *
 * Invariants:
 * - the sale is a valid Sale State (structure, items, monetary amounts)
 * - a requested line exists in the sale
 *
 * Any status can be priced: an open basket, a sale pending payment, a
 * completed or a cancelled one.
 */
export abstract class SalePricingInvariantsService {
  /** @throws InvalidSaleStateError if the sale is invalid. */
  abstract validateSale(sale: SaleState): void;

  /**
   * Valid sale -> sale item id -> the line.
   * @throws InvalidSaleStateError if the sale is invalid.
   * @throws InvalidSalePricingRequestError: INVALID_SALE_ITEM_ID or
   *   SALE_ITEM_NOT_FOUND.
   */
  abstract validateSaleItemExists(
    sale: SaleState,
    saleItemId: string,
  ): SaleItemState;
}
