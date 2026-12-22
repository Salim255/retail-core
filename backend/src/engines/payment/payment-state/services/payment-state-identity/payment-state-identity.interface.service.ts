import { PaymentState } from '../../types/payment-state.type.js';

/**
 * Payment State Identity: the permanent identity of a payment attempt.
 * It is opaque and case-sensitive, like sale and product ids: PAY-001 and
 * pay-001 are two different payments.
 */
export abstract class PaymentStateIdentityService {
  /**
   * The payment id, e.g. "PAY-001".
   * @throws InvalidPaymentStateError if the state is invalid.
   */
  abstract getPaymentIdentity(state: PaymentState): string;
}
