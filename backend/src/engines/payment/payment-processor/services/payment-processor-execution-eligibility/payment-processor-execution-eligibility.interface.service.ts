import { CheckoutState } from '../../../../seles/checkout-manager/types/checkout-state.type.js';
import { SaleState } from '../../../../seles/sale-state/types/sale-state.type.js';
import { PaymentState } from '../../../payment-state/types/payment-state.type.js';

/**
 * Payment Processor Execution Eligibility: a valid payment is not
 * necessarily still executable. Its checkout may have been cancelled
 * since the attempt was created, or the sale completed another way.
 *
 * Reuses the Payment Manager's rules instead of repeating them:
 *
 *   Rule                                        Owner
 *   PPE-04, PPE-05 checkout exists, PREPARED    Payment Manager
 *   PPE-06 sale PENDING_PAYMENT                 Payment Manager
 *   PPE-07 payment, sale, checkout match        Processor, Payment Manager
 *   PPE-08 amount = locked checkout amount      Payment Manager
 *   PPE-09 payment and checkout currency        Payment Manager
 *   current attempt in the collection           Processor
 */
export abstract class PaymentProcessorExecutionEligibilityService {
  /**
   * The payment is in the authoritative collection, unchanged -> the
   * checkout is payable for the sale -> the payment belongs to the
   * checkout -> every attempt of the checkout matches its sale, amount
   * and currency.
   * @throws InvalidPaymentProcessingError, InvalidPaymentManagementError,
   *   InvalidSaleStateError or InvalidCheckoutStateError naming the first
   *   violated rule.
   */
  abstract assertPaymentCanStart(
    currentPayment: PaymentState,
    sale: SaleState,
    checkout: CheckoutState,
    payments: readonly PaymentState[],
  ): void;
}
