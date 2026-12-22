import { InvalidPaymentAmountError } from '../../../payment-amount-validator/errors/payment-amount-validator.errors.js';
import { PaymentAmountValidatorService } from '../../../payment-amount-validator/services/payment-amount-validator.interface.service.js';
import { PaymentStateService } from '../../../payment-state/services/payment-state.interface.service.js';
import { PaymentMethod } from '../../../payment-state/types/payment-method.type.js';
import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import {
  CARD_CHARGE_DISCREPANCY_REASONS,
  CARD_EVIDENCE_FIELDS,
  CARD_PAYMENT_COMMAND_FIELDS,
  CASH_EVIDENCE_FIELDS,
  CASH_PAYMENT_COMMAND_FIELDS,
  EXECUTABLE_PAYMENT_STATUS,
  RESOLVABLE_PAYMENT_STATUS,
  HANDLED_PAYMENT_METHODS,
  PAYMENT_METHOD_INPUT_FIELDS,
  RESULT_AMOUNT_ERROR_CODES,
  SUCCESSFUL_PAYMENT_METHOD_OUTCOME,
} from '../../constants/payment-method-handler.constants.js';
import { InvalidPaymentMethodHandlingError } from '../../errors/payment-method-handler.errors.js';
import { CardExecutionEvidence } from '../../types/card-execution-evidence.type.js';
import { CardPaymentCommand } from '../../types/card-payment-command.type.js';
import { CashExecutionEvidence } from '../../types/cash-execution-evidence.type.js';
import { CashPaymentCommand } from '../../types/cash-payment-command.type.js';
import { PaymentMethodHandlerErrorCode } from '../../types/payment-method-handler-error-code.enum.js';
import { PaymentMethodInput } from '../../types/payment-method-input.type.js';
import { PaymentMethodResultReason } from '../../types/payment-method-result-reason.enum.js';
import { PaymentMethodResult } from '../../types/payment-method-result.type.js';
import {
  hasOnlyFields,
  isKnownOutcome,
  isNonBlankString,
  isObject,
  isPaymentMethodOutcome,
} from '../../utils/payment-method-handler.utils.js';
import { PaymentMethodInvariantsService } from './payment-method-invariants.interface.service.js';

type ExecutionEvidence = CashExecutionEvidence | CardExecutionEvidence;

export class PaymentMethodInvariantsServiceImpl extends PaymentMethodInvariantsService {
  constructor(
    private readonly paymentState: PaymentStateService,
    private readonly paymentAmounts: PaymentAmountValidatorService,
  ) {
    super();
  }

  // ---------- method selection
  validatePaymentMethodInput(input: PaymentMethodInput): void {
    if (!isObject(input)) {
      this.fail(PaymentMethodHandlerErrorCode.INVALID_PAYMENT_METHOD_INPUT);
    }
  }

  validateInputHasOnlyKnownProperties(input: PaymentMethodInput): void {
    if (!hasOnlyFields(input, PAYMENT_METHOD_INPUT_FIELDS)) {
      this.fail(PaymentMethodHandlerErrorCode.UNEXPECTED_INPUT_PROPERTY);
    }
  }

  validatePaymentMethodIsSupported(method: PaymentMethod): void {
    if (!HANDLED_PAYMENT_METHODS.includes(method)) {
      this.fail(PaymentMethodHandlerErrorCode.UNSUPPORTED_PAYMENT_METHOD);
    }
  }

  validateMethodMatchesPayment(
    payment: PaymentState,
    method: PaymentMethod,
  ): void {
    if (payment.method !== method) {
      this.fail(PaymentMethodHandlerErrorCode.PAYMENT_METHOD_MISMATCH);
    }
  }

  // ---------- current payment
  validatePaymentState(payment: PaymentState): void {
    this.paymentState.validatePaymentState(payment);
  }

  validatePaymentIsProcessing(payment: PaymentState): void {
    if (payment.status !== EXECUTABLE_PAYMENT_STATUS) {
      this.fail(PaymentMethodHandlerErrorCode.PAYMENT_NOT_PROCESSING);
    }
  }

  validatePaymentIsUncertain(payment: PaymentState): void {
    if (payment.status !== RESOLVABLE_PAYMENT_STATUS) {
      this.fail(PaymentMethodHandlerErrorCode.PAYMENT_NOT_UNCERTAIN);
    }
  }

  // ---------- command
  validatePaymentCommand(
    command: CashPaymentCommand | CardPaymentCommand,
  ): void {
    if (!isObject(command)) {
      this.fail(PaymentMethodHandlerErrorCode.INVALID_PAYMENT_COMMAND);
    }
  }

  validateCashCommandHasOnlyKnownProperties(command: CashPaymentCommand): void {
    if (!hasOnlyFields(command, CASH_PAYMENT_COMMAND_FIELDS)) {
      this.fail(PaymentMethodHandlerErrorCode.UNEXPECTED_COMMAND_PROPERTY);
    }
  }

  validateCardCommandHasOnlyKnownProperties(command: CardPaymentCommand): void {
    if (!hasOnlyFields(command, CARD_PAYMENT_COMMAND_FIELDS)) {
      this.fail(PaymentMethodHandlerErrorCode.UNEXPECTED_COMMAND_PROPERTY);
    }
  }

  validateCommandPaymentId(paymentId: string): void {
    if (!isNonBlankString(paymentId)) {
      this.fail(PaymentMethodHandlerErrorCode.INVALID_PAYMENT_ID);
    }
  }

  validateCommandMatchesPayment(
    command: CashPaymentCommand | CardPaymentCommand,
    payment: PaymentState,
  ): void {
    if (command.paymentId !== payment.paymentId) {
      this.fail(PaymentMethodHandlerErrorCode.PAYMENT_ID_MISMATCH);
    }
  }

  validateTenderedAmount(tenderedAmount: number): void {
    this.withHandlerCode(
      PaymentMethodHandlerErrorCode.INVALID_TENDERED_AMOUNT,
      () => this.paymentAmounts.validateMonetaryAmount(tenderedAmount),
    );
    if (tenderedAmount === 0) {
      this.fail(PaymentMethodHandlerErrorCode.INVALID_TENDERED_AMOUNT);
    }
  }

  validateTenderCoversRequiredAmount(
    payment: PaymentState,
    tenderedAmount: number,
  ): void {
    if (
      !this.paymentAmounts.hasSufficientAmount(
        payment.requiredAmount,
        tenderedAmount,
      )
    ) {
      this.fail(PaymentMethodHandlerErrorCode.INSUFFICIENT_TENDERED_AMOUNT);
    }
  }

  // ---------- evidence
  validateExecutionEvidence(evidence: ExecutionEvidence): void {
    if (!isObject(evidence)) {
      this.fail(PaymentMethodHandlerErrorCode.INVALID_EXECUTION_EVIDENCE);
    }
  }

  validateCashEvidenceOutcome(evidence: CashExecutionEvidence): void {
    if (!isKnownOutcome(CASH_EVIDENCE_FIELDS, evidence.outcome)) {
      this.fail(PaymentMethodHandlerErrorCode.UNKNOWN_EXECUTION_OUTCOME);
    }
  }

  validateCardEvidenceOutcome(evidence: CardExecutionEvidence): void {
    if (!isKnownOutcome(CARD_EVIDENCE_FIELDS, evidence.outcome)) {
      this.fail(PaymentMethodHandlerErrorCode.UNKNOWN_EXECUTION_OUTCOME);
    }
  }

  validateCashEvidenceHasOnlyKnownProperties(
    evidence: CashExecutionEvidence,
  ): void {
    if (!hasOnlyFields(evidence, CASH_EVIDENCE_FIELDS[evidence.outcome])) {
      this.fail(PaymentMethodHandlerErrorCode.UNEXPECTED_EVIDENCE_PROPERTY);
    }
  }

  validateCardEvidenceHasOnlyKnownProperties(
    evidence: CardExecutionEvidence,
  ): void {
    if (!hasOnlyFields(evidence, CARD_EVIDENCE_FIELDS[evidence.outcome])) {
      this.fail(PaymentMethodHandlerErrorCode.UNEXPECTED_EVIDENCE_PROPERTY);
    }
  }

  validateEvidenceMatchesPayment(
    evidence: ExecutionEvidence,
    payment: PaymentState,
  ): void {
    if (evidence.paymentId !== payment.paymentId) {
      this.fail(PaymentMethodHandlerErrorCode.EVIDENCE_PAYMENT_MISMATCH);
    }
  }

  validateConfirmedAmount(amount: number): void {
    this.withHandlerCode(
      PaymentMethodHandlerErrorCode.INVALID_EVIDENCE_AMOUNT,
      () => this.paymentAmounts.validateMonetaryAmount(amount),
    );
  }

  validateConfirmedCurrency(currency: string): void {
    if (!isNonBlankString(currency)) {
      this.fail(PaymentMethodHandlerErrorCode.INVALID_EVIDENCE_CURRENCY);
    }
  }

  validateEvidenceReason(reason: string): void {
    if (!isNonBlankString(reason)) {
      this.fail(PaymentMethodHandlerErrorCode.INVALID_EVIDENCE_REASON);
    }
  }

  confirmsCashReceipt(receivedAmount: number, tenderedAmount: number): boolean {
    return receivedAmount === tenderedAmount;
  }

  confirmsReturnedChange(
    returnedChange: number,
    requiredChange: number,
  ): boolean {
    return returnedChange === requiredChange;
  }

  findCardChargeDiscrepancy(
    chargedAmount: number,
    chargedCurrency: string,
    payment: PaymentState,
  ): PaymentMethodResultReason | null {
    try {
      this.paymentAmounts.validateCardPaymentAmount({
        requiredAmount: payment.requiredAmount,
        requiredCurrency: payment.currency,
        chargedAmount,
        chargedCurrency,
      });
      return null;
    } catch (error) {
      const reason =
        error instanceof InvalidPaymentAmountError
          ? CARD_CHARGE_DISCREPANCY_REASONS[error.code]
          : undefined;
      if (reason === undefined) throw error;
      return reason;
    }
  }

  // ---------- normalized result
  validateResultMatchesPayment(
    payment: PaymentState,
    result: PaymentMethodResult,
  ): void {
    if (
      result.paymentId !== payment.paymentId ||
      result.saleId !== payment.saleId ||
      result.checkoutId !== payment.checkoutId ||
      result.method !== payment.method ||
      result.requiredAmount !== payment.requiredAmount ||
      result.currency !== payment.currency
    ) {
      this.fail(PaymentMethodHandlerErrorCode.RESULT_PAYMENT_MISMATCH);
    }
  }

  validateResultOutcome(result: PaymentMethodResult): void {
    if (!isPaymentMethodOutcome(result.outcome)) {
      this.fail(PaymentMethodHandlerErrorCode.INVALID_RESULT_OUTCOME);
    }
  }

  validateResultAmountConsistency(result: PaymentMethodResult): void {
    try {
      this.paymentAmounts.validatePaymentAmountConsistency({
        method: result.method,
        status: result.outcome,
        requiredAmount: result.requiredAmount,
        receivedAmount: result.receivedAmount,
        appliedAmount: result.appliedAmount,
        changeAmount: result.changeAmount,
      });
    } catch (error) {
      if (!(error instanceof InvalidPaymentAmountError)) throw error;
      this.fail(RESULT_AMOUNT_ERROR_CODES[error.code]);
    }
  }

  validateResultReason(result: PaymentMethodResult): void {
    const valid =
      result.outcome === SUCCESSFUL_PAYMENT_METHOD_OUTCOME
        ? result.reason === null
        : isNonBlankString(result.reason);
    if (!valid) {
      this.fail(PaymentMethodHandlerErrorCode.INVALID_RESULT_REASON);
    }
  }

  /** Runs a monetary check, reporting its failure with the given code. */
  private withHandlerCode(
    code: PaymentMethodHandlerErrorCode,
    check: () => void,
  ): void {
    try {
      check();
    } catch (error) {
      if (!(error instanceof InvalidPaymentAmountError)) throw error;
      this.fail(code);
    }
  }

  private fail(code: PaymentMethodHandlerErrorCode): never {
    throw new InvalidPaymentMethodHandlingError(code);
  }
}
