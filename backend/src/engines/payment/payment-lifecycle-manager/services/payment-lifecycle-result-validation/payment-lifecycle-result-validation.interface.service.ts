import { PaymentMethodResult } from '../../../payment-method-handler/types/payment-method-result.type.js';
import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { PaymentStatus } from '../../../payment-state/types/payment-status.type.js';

/**
 * Payment Lifecycle Result Validation: the checks the three
 * outcome-based operations share. Matching identities and amounts is
 * necessary, but it does not authenticate the evidence: the result must
 * already come from the trusted execution or resolution capability.
 *
 *   Payment State    Execution result
 *   paymentId        paymentId
 *   saleId           saleId
 *   checkoutId       checkoutId
 *   method           method
 *   currency         currency
 *   requiredAmount   requiredAmount
 */
export abstract class PaymentLifecycleResultValidationService {
  /**
   * Result object -> payment -> sale and checkout -> method -> required
   * amount -> currency.
   * @throws InvalidPaymentLifecycleError naming the first mismatch.
   */
  abstract assertPaymentResultMatches(
    currentPayment: PaymentState,
    result: PaymentMethodResult,
  ): void;

  /**
   * The outcome the target status needs -> its reason (none for success,
   * a reason otherwise) -> amounts consistent for the target status.
   * @throws InvalidPaymentLifecycleError naming the first violated rule.
   */
  abstract assertResultSupportsStatus(
    result: PaymentMethodResult,
    targetStatus: PaymentStatus,
  ): void;
}
