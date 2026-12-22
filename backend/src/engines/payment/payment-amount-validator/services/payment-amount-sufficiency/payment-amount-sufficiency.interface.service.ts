/**
 * Payment Amount Sufficiency: does a proposed amount cover the required
 * one? Sufficiency is not success: EUR 20.00 covers EUR 12.10, but 7.90
 * must still be returned.
 *
 *   Required  Provided  Sufficient  Outstanding
 *   1210      800       no          410
 *   1210      1210      yes         0
 *   1210      2000      yes         0
 *
 * The outstanding amount is the shortfall of a proposed tender, not a
 * balance left after a partial collection. Invalid input is an error,
 * never a misleading answer.
 */
export abstract class PaymentAmountSufficiencyService {
  /**
   * @throws InvalidPaymentAmountError if an amount is invalid.
   */
  abstract hasSufficientAmount(
    requiredAmount: number,
    providedAmount: number,
  ): boolean;

  /**
   * max(0, required - provided).
   * @throws InvalidPaymentAmountError if an amount is invalid.
   */
  abstract calculateOutstandingAmount(
    requiredAmount: number,
    providedAmount: number,
  ): number;
}
