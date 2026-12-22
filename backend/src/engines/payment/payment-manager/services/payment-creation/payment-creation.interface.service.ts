import { CheckoutState } from '../../../../seles/checkout-manager/types/checkout-state.type.js';
import { SaleState } from '../../../../seles/sale-state/types/sale-state.type.js';
import { PaymentState } from '../../../../payment/payment-state/types/payment-state.type.js';
import { CreatePaymentCommand } from '../../types/create-payment-command.type.js';

/**
 * Payment Creation: creates a new payment attempt for a prepared
 * checkout. Creating a payment collects no money: the attempt starts
 * PENDING with nothing received, applied or returned.
 *
 * Actors: the cashier, once the customer chooses how to pay.
 *
 * Steps, in order (nothing is created unless every step succeeds):
 * 1. Command       an object with only its four fields; valid ids;
 *                  CASH or CARD
 * 2. States        Sale State and Checkout State valid
 * 3. Associations  the command names the supplied sale and checkout
 * 4. Eligibility   checkout belongs to the sale; PENDING_PAYMENT,
 *                  PREPARED, positive amount equal to the locked sale
 *                  total, same and payable currency
 *                  (Payment Checkout Eligibility)
 * 5. Identity      payment id globally unique, never reused
 *                  (Payment ID Validation)
 * 6. History       the checkout's attempts are consistent, none
 *                  succeeded, none unresolved (Payment Attempt Validation)
 * 7. Requirement   amount and currency derived from the Checkout State
 * 8. Create        Payment State's createPaymentState()
 *
 * Example: CASH for SAL-001 / CHK-001 (1210) -> PAY-001 PENDING,
 * required 1210, received 0, applied 0, change 0.
 *
 * Limitation: uniqueness and eligibility are checked against the
 * supplied collection; two callers with the same outdated collection
 * could both pass. Concurrency is handled later.
 */
export abstract class PaymentCreationService {
  /**
   * @returns a new immutable PENDING Payment State; no input is modified.
   * @throws InvalidPaymentManagementError naming the first violated rule.
   * @throws InvalidSaleStateError, InvalidCheckoutStateError or
   *   InvalidPaymentStateError if a given state is invalid.
   */
  abstract createPayment(
    command: CreatePaymentCommand,
    currentSale: SaleState,
    currentCheckout: CheckoutState,
    existingPayments: readonly PaymentState[],
  ): PaymentState;
}
