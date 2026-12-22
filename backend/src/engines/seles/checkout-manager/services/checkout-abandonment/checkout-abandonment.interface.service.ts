import { Reservation } from '../../../../inventory/inventory-reservation/types/reservation.type.js';
import { StockState } from '../../../../inventory/inventory-stock-state/types/stock-state.type.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { CheckoutClosingResult } from '../../types/checkout-closing-result.type.js';
import { CheckoutPaymentAssessment } from '../../../../payment/payment-processor/types/checkout-payment-assessment.type.js';
import { CheckoutState } from '../../types/checkout-state.type.js';

/**
 * Abandon Checkout (status ABANDONED): the customer leaves checkout but
 * not the purchase. The reservations are released and the sale returns
 * to OPEN so products can change; the attempt stays ABANDONED for good,
 * and checking out again starts a new checkout.
 *
 * Actors: the cashier, e.g. when the customer wants to add a product
 * before paying.
 *
 * Example: CHK-001 for SAL-001 -> milk 100/22 back to 100/20, bread
 * 50/13 -> 50/10, coffee 30/6 -> 30/5; SAL-001 OPEN, CHK-001 ABANDONED.
 *
 * Steps, in order (nothing is produced unless every step succeeds):
 * 1. Checkout   PREPARED, for this sale; sale PENDING_PAYMENT
 * 2. Payment    the Payment Processor's assessment for this checkout:
 *               NO_PAYMENT or NOT_REQUIRED. An unresolved payment
 *               must be settled first, a PENDING one safely
 *               cancelled; a collected one is never walked away from
 * 3. Inventory  every reservation checked, then released
 *               (Checkout Stock Release)
 * 4. Sale       PENDING_PAYMENT -> OPEN (Sale Lifecycle Manager)
 * 5. Checkout   PREPARED -> ABANDONED (Checkout State)
 */
export abstract class CheckoutAbandonmentService {
  /**
   * @returns the OPEN sale, the ABANDONED checkout, and the new stock
   *   states and RELEASED reservations; no input is modified.
   * @throws InvalidCheckoutError naming the first violated rule.
   * @throws InvalidSaleStateError, InvalidCheckoutStateError,
   *   InvalidStockStateError or InvalidReservationError if a given state
   *   is invalid.
   */
  abstract abandonCheckout(
    sale: SaleState,
    checkout: CheckoutState,
    payment: CheckoutPaymentAssessment,
    reservations: readonly Reservation[],
    stocks: readonly StockState[],
  ): CheckoutClosingResult;
}
