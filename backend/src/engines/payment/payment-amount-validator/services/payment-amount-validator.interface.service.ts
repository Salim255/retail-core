import { CardAmountValidationInput } from '../types/card-amount-validation-input.type.js';
import { CashAmountBreakdown } from '../types/cash-amount-breakdown.type.js';
import { PaymentAmountConsistencyInput } from '../types/payment-amount-consistency-input.type.js';

/**
 * Payment Amount Validator: the single source of monetary validation and
 * calculation rules for the Payment Engine. It answers "are the monetary
 * amounts mathematically correct?", never whether money was collected.
 *
 * | Component              | Answers                                    |
 * |------------------------|--------------------------------------------|
 * | Payment State          | Is this complete payment state valid?      |
 * | Payment Manager        | Is creating this payment attempt permitted?|
 * | Payment Method Handler | What does the execution evidence mean?     |
 * | Payment Amount Validator | Are the monetary amounts correct?        |
 *
 * It works on amounts and small inputs, never on the complete Payment
 * State, so Payment State and the Payment Method Handler can depend on
 * it without a cycle.
 *
 * This is the public contract. Its work is split across focused
 * sub-services, one folder each:
 * - payment-amount-invariants          every rule, one method each
 * - payment-amount-validation          validateMonetaryAmount,
 *                                      validateRequiredAmount
 * - payment-amount-sufficiency         hasSufficientAmount,
 *                                      calculateOutstandingAmount
 * - payment-amount-cash-calculation    calculateCashChange,
 *                                      calculateCashAmountBreakdown
 * - payment-amount-card-validation     validateCardPaymentAmount
 * - payment-amount-consistency         validatePaymentAmountConsistency
 *
 * Every operation is synchronous, deterministic and side-effect free.
 */
export abstract class PaymentAmountValidatorService {
  /** @see PaymentAmountValidationService.validateMonetaryAmount */
  abstract validateMonetaryAmount(amount: number): void;

  /** @see PaymentAmountValidationService.validateRequiredAmount */
  abstract validateRequiredAmount(requiredAmount: number): void;

  /** @see PaymentAmountSufficiencyService.hasSufficientAmount */
  abstract hasSufficientAmount(
    requiredAmount: number,
    providedAmount: number,
  ): boolean;

  /** @see PaymentAmountSufficiencyService.calculateOutstandingAmount */
  abstract calculateOutstandingAmount(
    requiredAmount: number,
    providedAmount: number,
  ): number;

  /** @see PaymentAmountCashCalculationService.calculateCashChange */
  abstract calculateCashChange(
    requiredAmount: number,
    tenderedAmount: number,
  ): number;

  /** @see PaymentAmountCashCalculationService.calculateCashAmountBreakdown */
  abstract calculateCashAmountBreakdown(
    requiredAmount: number,
    tenderedAmount: number,
  ): CashAmountBreakdown;

  /** @see PaymentAmountCardValidationService.validateCardPaymentAmount */
  abstract validateCardPaymentAmount(input: CardAmountValidationInput): void;

  /** @see PaymentAmountConsistencyService.validatePaymentAmountConsistency */
  abstract validatePaymentAmountConsistency(
    input: PaymentAmountConsistencyInput,
  ): void;
}
