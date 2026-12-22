import { CardAmountValidationInput } from '../../types/card-amount-validation-input.type.js';

/**
 * Payment Amount Card Validation: a confirmed card charge must match the
 * obligation exactly, in amount and currency. Cards allow no overpayment
 * with change and no partial payment.
 *
 *   Required   Charged    Result
 *   EUR 12.10  EUR 12.10  valid
 *   EUR 12.10  EUR 12.09  PAYMENT_AMOUNT_MISMATCH
 *   EUR 12.10  EUR 12.11  PAYMENT_AMOUNT_MISMATCH
 *   EUR 12.10  EUR 0.00   PAYMENT_AMOUNT_MISMATCH
 *   EUR 12.10  USD 12.10  PAYMENT_CURRENCY_MISMATCH
 *
 * A mismatch found after a charge is a discrepancy to report: it does not
 * prove that no money was collected, so the Payment Method Handler treats
 * it as unresolved rather than failed.
 */
export abstract class PaymentAmountCardValidationService {
  /**
   * Input -> required amount -> charged amount -> supported required
   * currency -> same currency -> same amount.
   * @throws InvalidPaymentAmountError naming the first violated rule.
   */
  abstract validateCardPaymentAmount(input: CardAmountValidationInput): void;
}
