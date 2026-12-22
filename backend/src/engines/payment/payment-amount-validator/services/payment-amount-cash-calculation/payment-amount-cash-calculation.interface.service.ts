import { CashAmountBreakdown } from '../../types/cash-amount-breakdown.type.js';

/**
 * Payment Amount Cash Calculation: the exact change owed on a sufficient
 * cash tender. With R required and T tendered, C = T - R, and only when
 * T >= R: change is never negative.
 *
 *   Required  Tendered  Change
 *   1210      1210      0
 *   1210      1500      290
 *   1210      2000      790
 *   1210      5000      3790
 *   1210      1000      rejected
 *
 * Calculating change neither confirms that the cash was received nor
 * that the register holds the coins to return it.
 */
export abstract class PaymentAmountCashCalculationService {
  /**
   * @throws InvalidPaymentAmountError if an amount is invalid, or
   *   INSUFFICIENT_PAYMENT_AMOUNT if the tender does not cover the
   *   required amount.
   */
  abstract calculateCashChange(
    requiredAmount: number,
    tenderedAmount: number,
  ): number;

  /**
   * The expected breakdown of a cash payment; frozen.
   * @throws InvalidPaymentAmountError as calculateCashChange.
   */
  abstract calculateCashAmountBreakdown(
    requiredAmount: number,
    tenderedAmount: number,
  ): CashAmountBreakdown;
}
