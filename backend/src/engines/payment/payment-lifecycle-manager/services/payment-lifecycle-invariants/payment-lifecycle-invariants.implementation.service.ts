import { InvalidPaymentAmountError } from '../../../payment-amount-validator/errors/payment-amount-validator.errors.js';
import { PaymentAmountValidatorService } from '../../../payment-amount-validator/services/payment-amount-validator.interface.service.js';
import { PaymentMethodOutcome } from '../../../payment-method-handler/types/payment-method-outcome.type.js';
import { PaymentMethodResult } from '../../../payment-method-handler/types/payment-method-result.type.js';
import { PaymentStateService } from '../../../payment-state/services/payment-state.interface.service.js';
import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { PaymentStatus } from '../../../payment-state/types/payment-status.type.js';
import {
  ALLOWED_PAYMENT_TRANSITIONS,
  RESULT_AMOUNT_LIFECYCLE_ERROR_CODES,
} from '../../constants/payment-lifecycle-manager.constants.js';
import { InvalidPaymentLifecycleError } from '../../errors/payment-lifecycle-manager.errors.js';
import { PaymentLifecycleErrorCode } from '../../types/payment-lifecycle-error-code.enum.js';
import {
  hasOnlyFields,
  isNonBlankString,
  isObject,
  isPaymentStatus,
} from '../../utils/payment-lifecycle-manager.utils.js';
import {
  PaymentLifecycleCommand,
  PaymentLifecycleInvariantsService,
} from './payment-lifecycle-invariants.interface.service.js';

export class PaymentLifecycleInvariantsServiceImpl extends PaymentLifecycleInvariantsService {
  constructor(
    private readonly paymentState: PaymentStateService,
    private readonly paymentAmounts: PaymentAmountValidatorService,
  ) {
    super();
  }

  // ---------- transition policy
  canTransition(from: PaymentStatus, to: PaymentStatus): boolean {
    return ALLOWED_PAYMENT_TRANSITIONS[from].includes(to);
  }

  isTerminalStatus(status: PaymentStatus): boolean {
    return ALLOWED_PAYMENT_TRANSITIONS[status].length === 0;
  }

  validateTargetStatus(status: PaymentStatus): void {
    if (!isPaymentStatus(status)) {
      this.fail(PaymentLifecycleErrorCode.INVALID_TARGET_STATUS);
    }
  }

  validateTransitionAllowed(
    payment: PaymentState,
    targetStatus: PaymentStatus,
  ): void {
    if (!this.canTransition(payment.status, targetStatus)) {
      this.fail(PaymentLifecycleErrorCode.PAYMENT_TRANSITION_NOT_ALLOWED);
    }
  }

  // ---------- current payment
  validatePaymentState(payment: PaymentState): void {
    this.paymentState.validatePaymentState(payment);
  }

  // ---------- command
  validateLifecycleCommand(command: PaymentLifecycleCommand): void {
    if (!isObject(command)) {
      this.fail(PaymentLifecycleErrorCode.INVALID_LIFECYCLE_COMMAND);
    }
  }

  validateCommandHasOnlyFields(
    command: PaymentLifecycleCommand,
    fields: readonly string[],
  ): void {
    if (!hasOnlyFields(command, fields)) {
      this.fail(PaymentLifecycleErrorCode.UNEXPECTED_COMMAND_PROPERTY);
    }
  }

  validateCommandPaymentId(paymentId: string): void {
    if (!isNonBlankString(paymentId)) {
      this.fail(PaymentLifecycleErrorCode.INVALID_PAYMENT_ID);
    }
  }

  validateCommandMatchesPayment(
    command: PaymentLifecycleCommand,
    payment: PaymentState,
  ): void {
    if (command.paymentId !== payment.paymentId) {
      this.fail(PaymentLifecycleErrorCode.PAYMENT_ID_MISMATCH);
    }
  }

  // ---------- execution result
  validatePaymentResult(result: PaymentMethodResult): void {
    if (!isObject(result)) {
      this.fail(PaymentLifecycleErrorCode.INVALID_PAYMENT_RESULT);
    }
  }

  validateResultPaymentIdMatches(
    payment: PaymentState,
    result: PaymentMethodResult,
  ): void {
    if (result.paymentId !== payment.paymentId) {
      this.fail(PaymentLifecycleErrorCode.RESULT_PAYMENT_MISMATCH);
    }
  }

  validateResultAssociationsMatch(
    payment: PaymentState,
    result: PaymentMethodResult,
  ): void {
    if (
      result.saleId !== payment.saleId ||
      result.checkoutId !== payment.checkoutId
    ) {
      this.fail(PaymentLifecycleErrorCode.RESULT_ASSOCIATION_MISMATCH);
    }
  }

  validateResultMethodMatches(
    payment: PaymentState,
    result: PaymentMethodResult,
  ): void {
    if (result.method !== payment.method) {
      this.fail(PaymentLifecycleErrorCode.RESULT_METHOD_MISMATCH);
    }
  }

  validateResultRequiredAmountMatches(
    payment: PaymentState,
    result: PaymentMethodResult,
  ): void {
    if (result.requiredAmount !== payment.requiredAmount) {
      this.fail(PaymentLifecycleErrorCode.RESULT_REQUIRED_AMOUNT_MISMATCH);
    }
  }

  validateResultCurrencyMatches(
    payment: PaymentState,
    result: PaymentMethodResult,
  ): void {
    if (result.currency !== payment.currency) {
      this.fail(PaymentLifecycleErrorCode.RESULT_CURRENCY_MISMATCH);
    }
  }

  validateResultOutcome(
    result: PaymentMethodResult,
    expectedOutcome: PaymentMethodOutcome,
  ): void {
    if (result.outcome !== expectedOutcome) {
      this.fail(PaymentLifecycleErrorCode.RESULT_OUTCOME_MISMATCH);
    }
  }

  validateResultHasNoReason(result: PaymentMethodResult): void {
    if (result.reason !== null) {
      this.fail(PaymentLifecycleErrorCode.UNEXPECTED_RESULT_REASON);
    }
  }

  validateResultHasReason(result: PaymentMethodResult): void {
    if (!isNonBlankString(result.reason)) {
      this.fail(PaymentLifecycleErrorCode.MISSING_RESULT_REASON);
    }
  }

  validateResultAmountsForStatus(
    result: PaymentMethodResult,
    targetStatus: PaymentStatus,
  ): void {
    try {
      this.paymentAmounts.validatePaymentAmountConsistency({
        method: result.method,
        status: targetStatus,
        requiredAmount: result.requiredAmount,
        receivedAmount: result.receivedAmount,
        appliedAmount: result.appliedAmount,
        changeAmount: result.changeAmount,
      });
    } catch (error) {
      if (!(error instanceof InvalidPaymentAmountError)) throw error;
      this.fail(RESULT_AMOUNT_LIFECYCLE_ERROR_CODES[error.code]);
    }
  }

  private fail(code: PaymentLifecycleErrorCode): never {
    throw new InvalidPaymentLifecycleError(code);
  }
}
