import { StockState } from '../../../../inventory/inventory-stock-state/types/stock-state.type.js';
import { ProductState } from '../../../../product-catalog/product-state/types/product-state.type.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { CheckoutPreparationRequest } from '../../types/checkout-preparation-request.type.js';
import { CheckoutPreparationResult } from '../../types/checkout-preparation-result.type.js';
import { CheckoutState } from '../../types/checkout-state.type.js';

/**
 * Prepare Checkout: turns an editable OPEN sale into a purchase that is
 * ready for payment, guaranteeing it can actually be fulfilled.
 *
 * Actors: the cashier, once the customer has finished scanning products.
 *
 * Steps, in order (nothing is produced unless every step succeeds):
 * 1. Request     checkout id, one reservation id per sale item
 * 2. Sale        valid, OPEN, has items; every item has one assignment
 * 3. Attempts    checkout id and reservation ids unused; no PREPARED
 *                checkout for the sale already
 * 4. Catalog     every product still sellable, in the sale's currency
 *                (Checkout Product Revalidation)
 * 5. Inventory   stock rechecked and reserved for every item
 *                (Checkout Stock Allocation -> Inventory Reservation)
 * 6. Amount      required amount from the Sale Pricing Calculator
 * 7. Lock        sale OPEN -> PENDING_PAYMENT (Sale Lifecycle Manager)
 * 8. Record      a new PREPARED checkout (Checkout State)
 *
 * Example: SAL-001 at ST-001, milk 2, bread 3, coffee 1 = EUR 12.10.
 * Milk 100 physical / 20 reserved becomes 100 / 22 (available 80 -> 78),
 * bread 50 / 10 -> 50 / 13, coffee 30 / 5 -> 30 / 6; the sale is
 * PENDING_PAYMENT and checkout CHK-001 is PREPARED for 1210 cents with
 * RES-001 (milk), RES-002 (bread) and RES-003 (coffee).
 *
 * The caller supplies the current catalog products and stock states of
 * the sale's items and the sale's earlier checkouts, and persists the
 * whole result together.
 */
export abstract class CheckoutPreparationService {
  /**
   * @returns the locked sale, the PREPARED checkout, and the new stock
   *   states and reservations; no input is modified.
   * @throws InvalidCheckoutError naming the first violated rule.
   * @throws InvalidSaleStateError, InvalidCheckoutStateError,
   *   InvalidProductStateError or InvalidStockStateError if a given state
   *   is invalid.
   */
  abstract prepareCheckout(
    sale: SaleState,
    request: CheckoutPreparationRequest,
    products: readonly ProductState[],
    stocks: readonly StockState[],
    existingCheckouts: readonly CheckoutState[],
  ): CheckoutPreparationResult;
}
