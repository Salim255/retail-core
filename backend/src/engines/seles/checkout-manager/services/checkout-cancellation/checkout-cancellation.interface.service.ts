import { Reservation } from '../../../../inventory/inventory-reservation/types/reservation.type.js';
import { StockState } from '../../../../inventory/inventory-stock-state/types/stock-state.type.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { CheckoutClosingResult } from '../../types/checkout-closing-result.type.js';
import { CheckoutPaymentAssessment } from '../../../../payment/payment-processor/types/checkout-payment-assessment.type.js';
import { CheckoutState } from '../../types/checkout-state.type.js';

/**
 * Cancel Checkout (status CANCELLED): the purchase is permanently
 * abandoned during checkout. The reservations are released and the sale
 * is cancelled; neither can change again.
 *
 * Actors: the cashier or a supervisor, e.g. when payment fails and the
 * customer leaves.
 *
 * Example: CHK-001 for SAL-001 -> milk 100/22 back to 100/20, bread
 * 50/13 -> 50/10, coffee 30/6 -> 30/5; SAL-001 and CHK-001 CANCELLED.
 *
 * Steps, in order (nothing is produced unless every step succeeds):
 * 1. Checkout   PREPARED, for this sale; sale PENDING_PAYMENT
 * 2. Payment    the Payment Processor's assessment for this checkout:
 *               NO_PAYMENT or NOT_REQUIRED. An unresolved payment
 *               must be settled first, a PENDING one safely
 *               cancelled; a collected one is never walked away from
 * 3. Inventory  every reservation checked, then released
 *               (Checkout Stock Release)
 * 4. Sale       PENDING_PAYMENT -> CANCELLED (Sale Lifecycle Manager)
 * 5. Checkout   PREPARED -> CANCELLED (Checkout State)
 */
export abstract class CheckoutCancellationService {
  /**
   * @returns the CANCELLED sale, the CANCELLED checkout, and the new stock
   *   states and RELEASED reservations; no input is modified.
   * @throws InvalidCheckoutError naming the first violated rule.
   * @throws InvalidSaleStateError, InvalidCheckoutStateError,
   *   InvalidStockStateError or InvalidReservationError if a given state
   *   is invalid.
   */
  abstract cancelCheckout(
    sale: SaleState,
    checkout: CheckoutState,
    payment: CheckoutPaymentAssessment,
    reservations: readonly Reservation[],
    stocks: readonly StockState[],
  ): CheckoutClosingResult;
}
