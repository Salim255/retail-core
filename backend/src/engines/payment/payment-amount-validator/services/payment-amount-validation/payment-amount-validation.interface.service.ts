/**
 * Payment Amount Validation: protects the validity and precision of a
 * single monetary value, in integer cents. 0.1 + 0.2 is
 * 0.30000000000000004 in JavaScript, while 10 + 20 is exactly 30.
 *
 *   Value                 General amount   Required amount
 *   1210                  valid            valid
 *   0                     valid            rejected (MAV-06)
 *   -100, 12.5            rejected         rejected
 *   '1210', NaN, Infinity rejected         rejected
 *   2^53 - 1              valid            valid
 *   2^53                  rejected         rejected
 */
export abstract class PaymentAmountValidationService {
  /**
   * Number -> whole cents -> safe -> not negative.
   * @throws InvalidPaymentAmountError naming the first violated rule.
   */
  abstract validateMonetaryAmount(amount: number): void;

  /**
   * A valid monetary amount greater than zero.
   * @throws InvalidPaymentAmountError naming the first violated rule.
   */
  abstract validateRequiredAmount(requiredAmount: number): void;
}
