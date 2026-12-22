import { CheckoutState } from '../../../../seles/checkout-manager/types/checkout-state.type.js';
import { SaleState } from '../../../../seles/sale-state/types/sale-state.type.js';

/**
 * Payment Checkout Eligibility: decides whether a sale and its checkout
 * are ready to receive a payment.
 *
 *   Sale              Checkout    Payable
 *   OPEN              none        no: still editable
 *   PENDING_PAYMENT   PREPARED    yes, subject to the payment history
 *   COMPLETED         COMPLETED   no: already finalized
 *   CANCELLED         CANCELLED   no: permanently terminated
 *
 * Both objects existing is not enough: the checkout must belong to the
 * sale (referential integrity). A zero-total checkout needs no payment:
 * the Checkout Manager finalizes it without one.
 */
export abstract class PaymentCheckoutEligibilityService {
  /**
   * Sale valid -> checkout valid -> checkout belongs to the sale -> sale
   * PENDING_PAYMENT -> checkout PREPARED -> positive amount -> amount
   * equals the locked sale total -> same currency -> payable currency.
   * @throws InvalidPaymentManagementError naming the first violated rule.
   * @throws InvalidSaleStateError or InvalidCheckoutStateError if a state
   *   is invalid.
   */
  abstract assertCheckoutIsPayable(
    currentSale: SaleState,
    currentCheckout: CheckoutState,
  ): void;
}
