import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { PaymentMethodInput } from '../../types/payment-method-input.type.js';
import { PaymentMethodResult } from '../../types/payment-method-result.type.js';

/**
 * Payment Method Selection: picks the handler from the payment's own,
 * immutable method (a strategy chosen by a discriminated union) and
 * returns the common result, whichever method ran.
 *
 *   payment.method  input.method  Handler
 *   CASH            CASH          Cash handling
 *   CARD            CARD          Card handling
 *   any             other         rejected (unsupported or mismatch)
 */
export abstract class PaymentMethodSelectionService {
  /**
   * Input (object, known properties, supported method) -> payment valid
   * -> input method is the payment's -> the method's handler.
   * @throws InvalidPaymentMethodHandlingError naming the first violated
   *   rule, including the handler's.
   * @throws InvalidPaymentStateError if the payment is invalid.
   */
  abstract handlePaymentMethod(
    currentPayment: PaymentState,
    input: PaymentMethodInput,
  ): PaymentMethodResult;

  /**
   * The same selection for an UNCERTAIN payment: the input carries the
   * original command with new evidence about that operation, and the
   * method's resolve handler interprets it. Nothing is charged again.
   * @throws InvalidPaymentMethodHandlingError naming the first violated
   *   rule, including the handler's.
   * @throws InvalidPaymentStateError if the payment is invalid.
   */
  abstract resolvePaymentMethod(
    currentPayment: PaymentState,
    originalInput: PaymentMethodInput,
  ): PaymentMethodResult;
}
