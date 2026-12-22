import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleInitiation } from '../../types/sale-initiation.type.js';

/**
 * Create Sale: initiates a new customer purchase at a particular retail
 * location.
 *
 * Actors: the cashier initiates the purchase; the Sale Manager creates
 * the sale and gives it its permanent identity.
 *
 * Example: cashier CSH-001, working at store ST-001, initiates a purchase.
 * The new sale receives the identity SAL-001. It is OPEN, empty and
 * anonymous: available for product scanning.
 *
 * Rules:
 * - the cashier and location are non-blank; the currency is ISO 4217
 * - the sale id is assigned, never supplied: one past the highest
 *   SAL-number already issued (SAL-001 for the first), so never reused
 * - a new sale is always OPEN, without items, and anonymous
 */
export abstract class SaleCreationService {
  /**
   * @param existingSales every sale issued so far; only their ids are read.
   * @throws InvalidSaleChangeError if the initiation or the sales list is
   *   invalid.
   */
  abstract createSale(
    initiation: SaleInitiation,
    existingSales: readonly SaleState[],
  ): SaleState;
}
