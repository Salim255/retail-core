import { Reservation } from '../../../../inventory/inventory-reservation/types/reservation.type.js';
import { StockState } from '../../../../inventory/inventory-stock-state/types/stock-state.type.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { CheckoutClosingResult } from '../../types/checkout-closing-result.type.js';
import { CheckoutState } from '../../types/checkout-state.type.js';
import { PaymentEvidence } from '../../types/payment-evidence.type.js';

/**
 * Complete Checkout (status COMPLETED): finalizes a paid purchase. With
 * verified payment evidence, it fulfils the checkout's reservations and
 * completes the sale, which becomes a permanent record.
 *
 * Actors: called once the Payment Engine (simulated evidence for now)
 * reports a successful payment.
 *
 * Steps, in order (nothing is produced unless every step succeeds):
 * 1. Checkout   PREPARED, for this sale; sale PENDING_PAYMENT
 * 2. Payment    evidence for this checkout, SUCCEEDED, same currency,
 *               exactly the required amount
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
    payment: PaymentEvidence,
    reservations: readonly Reservation[],
    stocks: readonly StockState[],
  ): CheckoutClosingResult;
}
