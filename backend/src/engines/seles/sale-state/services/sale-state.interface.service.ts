import { NewSaleDefinition } from '../types/new-sale-definition.type.js';
import { SaleIdentity } from '../types/sale-identity.type.js';
import { SaleItemTotal } from '../types/sale-item-total.type.js';
import { SaleState } from '../types/sale-state.type.js';

/**
 * Sale State: represents the current state of a customer purchase and
 * guarantees its structural and monetary integrity. It holds everything
 * the system knows about a sale: which products, how many units of each,
 * the captured selling price of each, the lifecycle status, the
 * sale's identity, location and cashier, and the registered
 * customer it is associated with (or none, for an anonymous purchase).
 *
 * Like Product State and Stock State, Sale State does not decide which
 * business operations happen; it guarantees the resulting state is valid.
 *
 * This is the public contract. Its work is split across focused
 * sub-services, one folder each:
 * - sale-state-invariants  structural, item and status rules
 * - sale-state-creation    new, empty OPEN sales
 * - sale-state-identity    sale id, location and cashier
 * - sale-state-totals      item totals, sale total, unit count
 * - sale-state-transition  allowed changes (internal to the sales engine)
 *
 * Every state is immutable, every operation synchronous, deterministic and
 * framework-independent.
 */
export abstract class SaleStateService {
  /** @see SaleStateCreationService.createSaleState */
  abstract createSaleState(definition: NewSaleDefinition): SaleState;

  /** @see SaleStateInvariantsService.validateSaleState */
  abstract validateSaleState(state: SaleState): void;

  /** @see SaleStateIdentityService.getSaleIdentity */
  abstract getSaleIdentity(state: SaleState): SaleIdentity;

  /** @see SaleStateTotalsService.calculateSaleItemTotals */
  abstract calculateSaleItemTotals(state: SaleState): readonly SaleItemTotal[];

  /** @see SaleStateTotalsService.calculateSaleTotal */
  abstract calculateSaleTotal(state: SaleState): number;

  /** @see SaleStateTotalsService.countSaleUnits */
  abstract countSaleUnits(state: SaleState): number;
}
