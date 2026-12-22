import { StockState } from '../../../inventory/inventory-stock-state/types/stock-state.type.js';
import { ProductState } from '../../../product-catalog/product-state/types/product-state.type.js';
import { SaleState } from '../../sale-state/types/sale-state.type.js';
import { CheckoutPreparationRequest } from '../types/checkout-preparation-request.type.js';
import { CheckoutPreparationResult } from '../types/checkout-preparation-result.type.js';
import { CheckoutState } from '../types/checkout-state.type.js';

/**
 * Checkout Manager: transforms a customer's intended purchase into a
 * finalized sale, keeping the sale, its payment requirement and the
 * inventory consistent. It is a business orchestrator: it combines the
 * specialised components instead of repeating their rules.
 *
 * | Relies on               | For                                  |
 * |-------------------------|--------------------------------------|
 * | Product Catalog         | product eligibility                  |
 * | Inventory               | availability; reserve, release, fulfil |
 * | Sale Pricing Calculator | the amount to pay                    |
 * | Sale Lifecycle Manager  | sale status transitions              |
 * | Payment Engine          | payment evidence (upcoming)          |
 *
 * Purchase flow:
 * 1. Prepare purchase        Sale Manager, Sale Item Manager
 * 2. Calculate amount        Sale Pricing Calculator
 * 3. Prepare checkout        Checkout Manager: prepareCheckout()
 * 4. Satisfy payment         Payment Engine (upcoming)
 * 5. Finalize checkout       Checkout Manager: completeCheckout()
 *
 * Each attempt is recorded as a Checkout State: the locked sale, its
 * required amount and the reservations made for it. A sale may have
 * several attempts, at most one PREPARED.
 *
 * Operations:
 * - prepareCheckout()   validate, reserve stock and lock the sale
 * - completeCheckout()  upcoming: verify payment, fulfil, complete
 * - abandonCheckout()   upcoming: release reservations, sale to OPEN
 * - cancelCheckout()    upcoming: release reservations, cancel the sale
 *
 * This is the public contract. Its work is split across focused
 * sub-services, one folder each:
 * - checkout-state-invariants       Checkout State rules CS-01..CS-11
 * - checkout-state-creation         new PREPARED checkout attempts
 * - checkout-state-transition       CS-12, CS-13 (internal)
 * - checkout-invariants             every Checkout Manager rule
 * - checkout-product-revalidation   products still sellable
 * - checkout-stock-allocation       stock rechecked and reserved
 * - checkout-preparation            prepareCheckout
 *
 * Every operation is synchronous, deterministic and framework-independent,
 * and returns new immutable states without modifying its inputs.
 */
export abstract class CheckoutManagerService {
  /** @see CheckoutPreparationService.prepareCheckout */
  abstract prepareCheckout(
    sale: SaleState,
    request: CheckoutPreparationRequest,
    products: readonly ProductState[],
    stocks: readonly StockState[],
    existingCheckouts: readonly CheckoutState[],
  ): CheckoutPreparationResult;
}
