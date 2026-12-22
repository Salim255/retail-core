import { PaymentStateService } from '../../../payment-state/services/payment-state.interface.service.js';
import { PaymentMethod } from '../../../payment-state/types/payment-method.type.js';
import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import {
  CARD_EVIDENCE_FIELDS,
  CARD_PAYMENT_COMMAND_FIELDS,
  CASH_EVIDENCE_FIELDS,
  CASH_PAYMENT_COMMAND_FIELDS,
  EXECUTABLE_PAYMENT_STATUS,
  HANDLED_PAYMENT_METHODS,
  PAYMENT_METHOD_INPUT_FIELDS,
  SUCCESSFUL_PAYMENT_METHOD_OUTCOME,
  UNCONFIRMED_AMOUNT,
  CARD_CHANGE_AMOUNT,
} from '../../constants/payment-method-handler.constants.js';
import { InvalidPaymentMethodHandlingError } from '../../errors/payment-method-handler.errors.js';
import { CardExecutionEvidence } from '../../types/card-execution-evidence.type.js';
import { CardPaymentCommand } from '../../types/card-payment-command.type.js';
import { CashExecutionEvidence } from '../../types/cash-execution-evidence.type.js';
import { CashPaymentCommand } from '../../types/cash-payment-command.type.js';
import { PaymentMethodHandlerErrorCode } from '../../types/payment-method-handler-error-code.enum.js';
import { PaymentMethodInput } from '../../types/payment-method-input.type.js';
import { PaymentMethodResult } from '../../types/payment-method-result.type.js';
import {
  hasOnlyFields,
  isKnownOutcome,
  isNonBlankString,
  isNonNegativeSafeInteger,
  isObject,
  isPaymentMethodOutcome,
  isPositiveSafeInteger,
} from '../../utils/payment-method-handler.utils.js';
import { PaymentMethodInvariantsService } from './payment-method-invariants.interface.service.js';

type ExecutionEvidence = CashExecutionEvidence | CardExecutionEvidence;

export class PaymentMethodInvariantsServiceImpl extends PaymentMethodInvariantsService {
  constructor(private readonly paymentState: PaymentStateService) {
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
    if (!isPositiveSafeInteger(tenderedAmount)) {
      this.fail(PaymentMethodHandlerErrorCode.INVALID_TENDERED_AMOUNT);
    }
  }

  validateTenderCoversRequiredAmount(
    payment: PaymentState,
    tenderedAmount: number,
  ): void {
    if (tenderedAmount < payment.requiredAmount) {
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
    if (!isNonNegativeSafeInteger(amount)) {
      this.fail(PaymentMethodHandlerErrorCode.INVALID_EVIDENCE_AMOUNT);
    }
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

  confirmsChargedCurrency(currency: string, payment: PaymentState): boolean {
    return currency === payment.currency;
  }

  confirmsChargedAmount(chargedAmount: number, payment: PaymentState): boolean {
    return chargedAmount === payment.requiredAmount;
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

  validateResultAmounts(result: PaymentMethodResult): void {
    if (
      !isNonNegativeSafeInteger(result.receivedAmount) ||
      !isNonNegativeSafeInteger(result.appliedAmount) ||
      !isNonNegativeSafeInteger(result.changeAmount)
    ) {
      this.fail(PaymentMethodHandlerErrorCode.INVALID_RESULT_AMOUNT);
    }
  }

  validateSuccessfulResultAmounts(result: PaymentMethodResult): void {
    if (result.outcome !== SUCCESSFUL_PAYMENT_METHOD_OUTCOME) return;
    if (
      result.appliedAmount !== result.requiredAmount ||
      result.receivedAmount !== result.appliedAmount + result.changeAmount
    ) {
      this.fail(PaymentMethodHandlerErrorCode.INCONSISTENT_RESULT_AMOUNTS);
    }
  }

  validateCardResultHasNoChange(result: PaymentMethodResult): void {
    if (
      result.method === 'CARD' &&
      result.changeAmount !== CARD_CHANGE_AMOUNT
    ) {
      this.fail(PaymentMethodHandlerErrorCode.CARD_CHANGE_NOT_ALLOWED);
    }
  }

  validateUnsuccessfulResultHasNoAmounts(result: PaymentMethodResult): void {
    if (result.outcome === SUCCESSFUL_PAYMENT_METHOD_OUTCOME) return;
    if (
      result.receivedAmount !== UNCONFIRMED_AMOUNT ||
      result.appliedAmount !== UNCONFIRMED_AMOUNT ||
      result.changeAmount !== UNCONFIRMED_AMOUNT
    ) {
      this.fail(PaymentMethodHandlerErrorCode.UNCONFIRMED_RESULT_AMOUNT);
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

  private fail(code: PaymentMethodHandlerErrorCode): never {
    throw new InvalidPaymentMethodHandlingError(code);
  }
}
