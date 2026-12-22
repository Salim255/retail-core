import { PaymentAmountConsistencyInput } from '../../types/payment-amount-consistency-input.type.js';

/**
 * Payment Amount Consistency: every amount may be valid on its own while
 * the breakdown is not. Received 2000, applied 1210, change 500 are all
 * valid amounts, yet 2000 != 1210 + 500: 290 is unaccounted for.
 *
 *   Snapshot                                Result
 *   CASH SUCCEEDED 1210 / 2000 / 1210 / 790   consistent
 *   CARD SUCCEEDED 1210 / 1210 / 1210 / 0     consistent
 *   CASH SUCCEEDED 1210 / 2000 / 1210 / 500   INCONSISTENT_PAYMENT_AMOUNTS
 *   CASH SUCCEEDED 1210 / 1000 / 1000 / 0     INCOMPLETE_PAYMENT_AMOUNT
 *   CARD SUCCEEDED 1210 / 2000 / 1210 / 790   CARD_CHANGE_NOT_ALLOWED
 *   CASH FAILED    1210 / 1210 / 1210 / 0     UNCONFIRMED_AMOUNTS_NOT_ALLOWED
 *   CARD UNCERTAIN 1210 / 0 / 0 / 0           consistent
 *   (required / received / applied / change)
 *
 * It validates a monetary snapshot; it never authorizes a status change.
 * Payment State and the Payment Method Handler both rely on it.
 */
export abstract class PaymentAmountConsistencyService {
  /**
   * Input -> method -> status -> required -> received -> applied ->
   * change -> applied <= required -> safe sum -> received = applied +
   * change -> no card change -> success complete, or nothing confirmed.
   * @throws InvalidPaymentAmountError naming the first violated rule.
   */
  abstract validatePaymentAmountConsistency(
    input: PaymentAmountConsistencyInput,
  ): void;
}
