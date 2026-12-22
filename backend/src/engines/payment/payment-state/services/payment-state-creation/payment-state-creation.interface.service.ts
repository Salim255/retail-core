import { CreatePaymentStateInput } from '../../types/create-payment-state-input.type.js';
import { PaymentState } from '../../types/payment-state.type.js';

/**
 * Payment State Creation: the factory for new payment attempts. It
 * applies the initial business defaults, then validates the result:
 *
 * | Property       | Initial value |
 * |----------------|---------------|
 * | status         | PENDING       |
 * | currency       | EUR           |
 * | receivedAmount | 0             |
 * | appliedAmount  | 0             |
 * | changeAmount   | 0             |
 *
 * Only the fields of CreatePaymentStateInput are read, so a payment can
 * never be created already SUCCEEDED or with confirmed amounts. The id
 * format is checked here; global uniqueness is the Payment Manager's job.
 */
export abstract class PaymentStateCreationService {
  /**
   * @returns a new, frozen PENDING payment state; the input is never
   *   modified.
   * @throws InvalidPaymentStateError naming the first violated rule.
   */
  abstract createPaymentState(input: CreatePaymentStateInput): PaymentState;
}
