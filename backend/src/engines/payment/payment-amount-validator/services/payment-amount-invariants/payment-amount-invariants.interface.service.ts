import { PaymentMethod } from '../../../payment-state/types/payment-method.type.js';
import { PaymentStatus } from '../../../payment-state/types/payment-status.type.js';
import { CardAmountValidationInput } from '../../types/card-amount-validation-input.type.js';
import { PaymentAmountConsistencyInput } from '../../types/payment-amount-consistency-input.type.js';

/**
 * Payment Amount Invariants: the single place where monetary rules are
 * enforced, one method per rule. Money is integer cents.
 *
 * Monetary amounts (MAV-01..08):
 * - a finite number, never coerced (MAV-01, MAV-05)
 * - whole cents (MAV-04), within the safe integer range (MAV-02)
 * - not negative (MAV-03); a required amount strictly positive (MAV-06)
 * - a supported currency (MAV-07)
 * - arithmetic stays within the safe integer range (MAV-08)
 * Payment amounts:
 * - 01 conservation: received = applied + change
 * - 02 full satisfaction: a success applies the required amount
 * - 03 applied <= required
 * - 04 card change is zero
 * - 05 a payment that has not succeeded confirms no money (for UNCERTAIN
 *   this does not prove that no money moved)
 *
 * validate* methods throw InvalidPaymentAmountError naming the violated
 * rule; coversRequiredAmount answers a question and never throws.
 */
export abstract class PaymentAmountInvariantsService {
  /** MAV-01, MAV-05: a number, not NaN, not infinite. */
  abstract validateAmountIsNumber(amount: number): void;

  /** MAV-04: whole cents. */
  abstract validateAmountIsWholeCents(amount: number): void;

  /** MAV-02: within the safe integer range. */
  abstract validateAmountIsSafe(amount: number): void;

  /** MAV-03: not negative. */
  abstract validateAmountIsNotNegative(amount: number): void;

  /** MAV-06: a required amount is greater than zero. */
  abstract validateRequiredAmountIsPositive(requiredAmount: number): void;

  /** MAV-07: the currency is supported. */
  abstract validateCurrencyIsSupported(currency: string): void;

  /** MAV-08: the sum of two valid amounts is still safe. */
  abstract validateSumIsSafe(left: number, right: number): void;

  /** True if the provided amount covers the required amount. */
  abstract coversRequiredAmount(
    requiredAmount: number,
    providedAmount: number,
  ): boolean;

  /** The provided amount covers the required amount. */
  abstract validateAmountIsSufficient(
    requiredAmount: number,
    providedAmount: number,
  ): void;

  /** The card input is an object. */
  abstract validateCardAmountInput(input: CardAmountValidationInput): void;

  /** The charge is in the required currency. */
  abstract validateChargedCurrencyMatches(
    input: CardAmountValidationInput,
  ): void;

  /** The charge is exactly the required amount. */
  abstract validateChargedAmountMatches(input: CardAmountValidationInput): void;

  /** The consistency input is an object. */
  abstract validateConsistencyInput(input: PaymentAmountConsistencyInput): void;

  /** The method is a known payment method. */
  abstract validatePaymentMethod(method: PaymentMethod): void;

  /** The status is a known payment status. */
  abstract validatePaymentStatus(status: PaymentStatus): void;

  /** Invariant 03: applied <= required. */
  abstract validateAppliedDoesNotExceedRequired(
    input: PaymentAmountConsistencyInput,
  ): void;

  /** Invariant 01: received = applied + change. */
  abstract validateReceivedIsAccountedFor(
    input: PaymentAmountConsistencyInput,
  ): void;

  /** Invariant 04: a card payment returns no change. */
  abstract validateCardHasNoChange(input: PaymentAmountConsistencyInput): void;

  /** Invariant 02: a successful payment applies the required amount. */
  abstract validateSuccessfulPaymentIsComplete(
    input: PaymentAmountConsistencyInput,
  ): void;

  /** Invariant 05: any other payment confirms no money. */
  abstract validateUnsuccessfulPaymentHasNoAmounts(
    input: PaymentAmountConsistencyInput,
  ): void;
}
