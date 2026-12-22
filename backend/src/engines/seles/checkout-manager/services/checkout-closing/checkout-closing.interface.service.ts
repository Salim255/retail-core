import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { CheckoutPaymentAssessment } from '../../../../payment/payment-processor/types/checkout-payment-assessment.type.js';
import { CheckoutClosingStatus } from '../../types/checkout-closing-status.type.js';
import { CheckoutState } from '../../types/checkout-state.type.js';
import { CheckoutStatus } from '../../types/checkout-status.type.js';

/**
 * Checkout Closing: the shared mechanics of ending a checkout attempt,
 * used by completion, abandonment and cancellation.
 *
 * Internal: callers use the named operations, which add their own steps
 * (settling the reservations, the sale transition).
 */
export abstract class CheckoutClosingService {
  /**
   * Checkout PREPARED -> belongs to the sale -> sale PENDING_PAYMENT.
   * @throws InvalidCheckoutError naming the first violated rule.
   * @throws InvalidCheckoutStateError or InvalidSaleStateError if a state
   *   is invalid.
   */
  abstract validateCheckoutCanClose(
    sale: SaleState,
    checkout: CheckoutState,
  ): void;

  /**
   * The Payment Processor's assessment is for this checkout, its sale,
   * currency and required amount, and its condition permits closing with
   * this status:
   *
   *   Condition     COMPLETED  ABANDONED  CANCELLED
   *   NO_PAYMENT    no         yes        yes
   *   UNRESOLVED    no         no         no
   *   SATISFIED     yes        no         no
   *   NOT_REQUIRED  yes        yes        yes
   *
   * @throws InvalidCheckoutError naming the first violated rule.
   */
  abstract validatePaymentAllowsClosing(
    checkout: CheckoutState,
    payment: CheckoutPaymentAssessment,
    status: CheckoutClosingStatus,
  ): void;

  /**
   * Moves the checkout to its final status through Checkout State,
   * changing nothing else.
   * @returns the new immutable checkout state.
   * @throws InvalidCheckoutStateError if the change is not allowed.
   */
  abstract closeCheckout(
    checkout: CheckoutState,
    status: CheckoutStatus,
  ): CheckoutState;
}
