import { InvalidPaymentAmountError } from '../../../payment-amount-validator/errors/payment-amount-validator.errors.js';
import { PaymentAmountValidatorService } from '../../../payment-amount-validator/services/payment-amount-validator.interface.service.js';
import { PaymentAmountErrorCode } from '../../../payment-amount-validator/types/payment-amount-error-code.enum.js';
import { PAYMENT_AMOUNT_STATE_ERROR_CODES } from '../../constants/payment-state.constants.js';
import { InvalidPaymentStateError } from '../../errors/payment-state.errors.js';
import { PaymentState } from '../../types/payment-state.type.js';
import { PaymentStateErrorCode } from '../../types/payment-state-error-code.enum.js';
import {
  canReturnChange,
  isNonBlankString,
  isPaymentMethod,
  isPaymentStatus,
  isSupportedPaymentCurrency,
} from '../../utils/payment-state.utils.js';
import { PaymentStateInvariantsService } from './payment-state-invariants.interface.service.js';

export class PaymentStateInvariantsServiceImpl extends PaymentStateInvariantsService {
  constructor(private readonly paymentAmounts: PaymentAmountValidatorService) {
    super();
  }

  validatePaymentState(state: PaymentState): void {
    this.assertIdentity(state);
    this.assertAmounts(state);
    this.assertAmountConsistency(state);
  }

  /** Object -> paymentId -> saleId -> checkoutId -> method -> currency -> status. */
  private assertIdentity(state: PaymentState): void {
    if (typeof state !== 'object' || state === null) {
      this.fail(PaymentStateErrorCode.INVALID_PAYMENT_STATE);
    }
    if (!isNonBlankString(state.paymentId)) {
      this.fail(PaymentStateErrorCode.INVALID_PAYMENT_ID);
    }
    if (!isNonBlankString(state.saleId)) {
      this.fail(PaymentStateErrorCode.INVALID_SALE_ID);
    }
    if (!isNonBlankString(state.checkoutId)) {
      this.fail(PaymentStateErrorCode.INVALID_CHECKOUT_ID);
    }
    if (!isPaymentMethod(state.method)) {
      this.fail(PaymentStateErrorCode.INVALID_PAYMENT_METHOD);
    }
    if (!isSupportedPaymentCurrency(state.currency)) {
      this.fail(PaymentStateErrorCode.UNSUPPORTED_CURRENCY);
    }
    if (!isPaymentStatus(state.status)) {
      this.fail(PaymentStateErrorCode.INVALID_PAYMENT_STATUS);
    }
  }

  /**
   * PS-08 required -> PS-10 received -> PS-11 applied -> PS-12 change,
   * each checked by the Payment Amount Validator and reported with the
   * field's own code.
   */
  private assertAmounts(state: PaymentState): void {
    this.withStateCode(PaymentStateErrorCode.INVALID_REQUIRED_AMOUNT, () =>
      this.paymentAmounts.validateRequiredAmount(state.requiredAmount),
    );
    this.withStateCode(PaymentStateErrorCode.INVALID_RECEIVED_AMOUNT, () =>
      this.paymentAmounts.validateMonetaryAmount(state.receivedAmount),
    );
    this.withStateCode(PaymentStateErrorCode.INVALID_APPLIED_AMOUNT, () =>
      this.paymentAmounts.validateMonetaryAmount(state.appliedAmount),
    );
    this.withStateCode(PaymentStateErrorCode.INVALID_CHANGE_AMOUNT, () =>
      this.paymentAmounts.validateMonetaryAmount(state.changeAmount),
    );
  }

  /**
   * PS-13 applied <= required -> PS-14 received = applied + change ->
   * PS-15 no card change -> PS-18 / PS-17 a success is fully applied, or
   * PS-19 nothing is confirmed. The Payment Amount Validator checks the
   * snapshot; its codes are translated into Payment State codes.
   */
  private assertAmountConsistency(state: PaymentState): void {
    try {
      this.paymentAmounts.validatePaymentAmountConsistency({
        method: state.method,
        status: state.status,
        requiredAmount: state.requiredAmount,
        receivedAmount: state.receivedAmount,
        appliedAmount: state.appliedAmount,
        changeAmount: state.changeAmount,
      });
    } catch (error) {
      if (!(error instanceof InvalidPaymentAmountError)) throw error;
      this.fail(this.stateCodeFor(error.code, state));
    }
  }

  /** PS-18: an incomplete successful card payment was charged wrongly. */
  private stateCodeFor(
    code: PaymentAmountErrorCode,
    state: PaymentState,
  ): PaymentStateErrorCode {
    if (
      code === PaymentAmountErrorCode.INCOMPLETE_PAYMENT_AMOUNT &&
      !canReturnChange(state.method)
    ) {
      return PaymentStateErrorCode.CARD_AMOUNT_MISMATCH;
    }
    return PAYMENT_AMOUNT_STATE_ERROR_CODES[code];
  }

  /** Runs a monetary check, reporting its failure with the given code. */
  private withStateCode(code: PaymentStateErrorCode, check: () => void): void {
    try {
      check();
    } catch (error) {
      if (!(error instanceof InvalidPaymentAmountError)) throw error;
      this.fail(code);
    }
  }

  private fail(code: PaymentStateErrorCode): never {
    throw new InvalidPaymentStateError(code);
  }
}
