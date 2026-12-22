import { SUCCESSFUL_PAYMENT_STATUS } from '../../../payment-state/constants/payment-state.constants.js';
import { PaymentMethod } from '../../../payment-state/types/payment-method.type.js';
import { PaymentStatus } from '../../../payment-state/types/payment-status.type.js';
import {
  CARD_CHANGE_AMOUNT,
  UNCONFIRMED_AMOUNT,
} from '../../constants/payment-amount-validator.constants.js';
import { InvalidPaymentAmountError } from '../../errors/payment-amount-validator.errors.js';
import { CardAmountValidationInput } from '../../types/card-amount-validation-input.type.js';
import { PaymentAmountConsistencyInput } from '../../types/payment-amount-consistency-input.type.js';
import { PaymentAmountErrorCode } from '../../types/payment-amount-error-code.enum.js';
import {
  canReturnChange,
  isFiniteNumber,
  isObject,
  isPaymentMethod,
  isPaymentStatus,
  isSupportedPaymentCurrency,
} from '../../utils/payment-amount-validator.utils.js';
import { PaymentAmountInvariantsService } from './payment-amount-invariants.interface.service.js';

export class PaymentAmountInvariantsServiceImpl extends PaymentAmountInvariantsService {
  validateAmountIsNumber(amount: number): void {
    if (!isFiniteNumber(amount)) {
      this.fail(PaymentAmountErrorCode.NON_NUMERIC_AMOUNT);
    }
  }

  validateAmountIsWholeCents(amount: number): void {
    if (!Number.isInteger(amount)) {
      this.fail(PaymentAmountErrorCode.FRACTIONAL_AMOUNT);
    }
  }

  validateAmountIsSafe(amount: number): void {
    if (!Number.isSafeInteger(amount)) {
      this.fail(PaymentAmountErrorCode.UNSAFE_AMOUNT);
    }
  }

  validateAmountIsNotNegative(amount: number): void {
    if (amount < 0) {
      this.fail(PaymentAmountErrorCode.NEGATIVE_AMOUNT);
    }
  }

  validateRequiredAmountIsPositive(requiredAmount: number): void {
    if (requiredAmount <= 0) {
      this.fail(PaymentAmountErrorCode.INVALID_REQUIRED_AMOUNT);
    }
  }

  validateCurrencyIsSupported(currency: string): void {
    if (!isSupportedPaymentCurrency(currency)) {
      this.fail(PaymentAmountErrorCode.UNSUPPORTED_CURRENCY);
    }
  }

  validateSumIsSafe(left: number, right: number): void {
    if (!Number.isSafeInteger(left + right)) {
      this.fail(PaymentAmountErrorCode.MONETARY_OVERFLOW);
    }
  }

  coversRequiredAmount(
    requiredAmount: number,
    providedAmount: number,
  ): boolean {
    return providedAmount >= requiredAmount;
  }

  validateAmountIsSufficient(
    requiredAmount: number,
    providedAmount: number,
  ): void {
    if (!this.coversRequiredAmount(requiredAmount, providedAmount)) {
      this.fail(PaymentAmountErrorCode.INSUFFICIENT_PAYMENT_AMOUNT);
    }
  }

  validateCardAmountInput(input: CardAmountValidationInput): void {
    if (!isObject(input)) {
      this.fail(PaymentAmountErrorCode.INVALID_CARD_AMOUNT_INPUT);
    }
  }

  validateChargedCurrencyMatches(input: CardAmountValidationInput): void {
    if (input.chargedCurrency !== input.requiredCurrency) {
      this.fail(PaymentAmountErrorCode.PAYMENT_CURRENCY_MISMATCH);
    }
  }

  validateChargedAmountMatches(input: CardAmountValidationInput): void {
    if (input.chargedAmount !== input.requiredAmount) {
      this.fail(PaymentAmountErrorCode.PAYMENT_AMOUNT_MISMATCH);
    }
  }

  validateConsistencyInput(input: PaymentAmountConsistencyInput): void {
    if (!isObject(input)) {
      this.fail(PaymentAmountErrorCode.INVALID_CONSISTENCY_INPUT);
    }
  }

  validatePaymentMethod(method: PaymentMethod): void {
    if (!isPaymentMethod(method)) {
      this.fail(PaymentAmountErrorCode.INVALID_PAYMENT_METHOD);
    }
  }

  validatePaymentStatus(status: PaymentStatus): void {
    if (!isPaymentStatus(status)) {
      this.fail(PaymentAmountErrorCode.INVALID_PAYMENT_STATUS);
    }
  }

  validateAppliedDoesNotExceedRequired(
    input: PaymentAmountConsistencyInput,
  ): void {
    if (input.appliedAmount > input.requiredAmount) {
      this.fail(PaymentAmountErrorCode.EXCESSIVE_APPLIED_AMOUNT);
    }
  }

  validateReceivedIsAccountedFor(input: PaymentAmountConsistencyInput): void {
    if (input.receivedAmount !== input.appliedAmount + input.changeAmount) {
      this.fail(PaymentAmountErrorCode.INCONSISTENT_PAYMENT_AMOUNTS);
    }
  }

  validateCardHasNoChange(input: PaymentAmountConsistencyInput): void {
    if (
      !canReturnChange(input.method) &&
      input.changeAmount !== CARD_CHANGE_AMOUNT
    ) {
      this.fail(PaymentAmountErrorCode.CARD_CHANGE_NOT_ALLOWED);
    }
  }

  validateSuccessfulPaymentIsComplete(
    input: PaymentAmountConsistencyInput,
  ): void {
    if (input.status !== SUCCESSFUL_PAYMENT_STATUS) return;
    if (input.appliedAmount !== input.requiredAmount) {
      this.fail(PaymentAmountErrorCode.INCOMPLETE_PAYMENT_AMOUNT);
    }
  }

  validateUnsuccessfulPaymentHasNoAmounts(
    input: PaymentAmountConsistencyInput,
  ): void {
    if (input.status === SUCCESSFUL_PAYMENT_STATUS) return;
    if (
      input.receivedAmount !== UNCONFIRMED_AMOUNT ||
      input.appliedAmount !== UNCONFIRMED_AMOUNT ||
      input.changeAmount !== UNCONFIRMED_AMOUNT
    ) {
      this.fail(PaymentAmountErrorCode.UNCONFIRMED_AMOUNTS_NOT_ALLOWED);
    }
  }

  private fail(code: PaymentAmountErrorCode): never {
    throw new InvalidPaymentAmountError(code);
  }
}
