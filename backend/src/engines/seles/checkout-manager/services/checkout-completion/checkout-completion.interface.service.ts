import { Reservation } from '../../../../inventory/inventory-reservation/types/reservation.type.js';
import { StockState } from '../../../../inventory/inventory-stock-state/types/stock-state.type.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { CheckoutClosingResult } from '../../types/checkout-closing-result.type.js';
import { CheckoutState } from '../../types/checkout-state.type.js';
import { CheckoutPaymentAssessment } from '../../../../payment/payment-processor/types/checkout-payment-assessment.type.js';

/**
 * Complete Checkout (status COMPLETED): finalizes a paid purchase. Once
 * the Payment Processor assesses the checkout's payment as SATISFIED (or
 * NOT_REQUIRED for a zero total), it fulfils the checkout's reservations
 * and completes the sale, which becomes a permanent record.
 *
 * Actors: called with the Payment Processor's assessCheckoutPayment(),
 * derived from the authoritative Payment States.
 *
 * Steps, in order (nothing is produced unless every step succeeds):
 * 1. Checkout   PREPARED, for this sale; sale PENDING_PAYMENT
 * 2. Payment    assessment for this checkout, its sale, currency and
 *               amount; SATISFIED or NOT_REQUIRED; exactly the required
 *               amount confirmed
 * 3. Inventory  every reservation checked, then fulfilled
 *               (Checkout Stock Fulfillment)
 * 4. Sale       PENDING_PAYMENT -> COMPLETED (Sale Lifecycle Manager)
 * 5. Checkout   PREPARED -> COMPLETED (Checkout State)
 *
 * Example: CHK-001 for SAL-001, 1210 cents paid by PAY-001 -> milk
 * 100/22 becomes 98/20, bread 50/13 -> 47/10, coffee 30/6 -> 29/5; sale
 * and checkout COMPLETED.
 */
export abstract class CheckoutCompletionService {
  /**
   * @returns the completed sale and checkout, and the new stock states
   *   and FULFILLED reservations; no input is modified.
   * @throws InvalidCheckoutError naming the first violated rule.
   * @throws InvalidSaleStateError, InvalidCheckoutStateError,
   *   InvalidStockStateError or InvalidReservationError if a given state
   *   is invalid.
   */
  abstract completeCheckout(
    sale: SaleState,
    checkout: CheckoutState,
    payment: CheckoutPaymentAssessment,
    reservations: readonly Reservation[],
    stocks: readonly StockState[],
  ): CheckoutClosingResult;
}
