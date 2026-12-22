import { PaymentAmountValidatorService } from '../../../payment-amount-validator/services/payment-amount-validator.interface.service.js';
import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { CashExecutionEvidence } from '../../types/cash-execution-evidence.type.js';
import { CashPaymentCommand } from '../../types/cash-payment-command.type.js';
import { PaymentMethodResultReason } from '../../types/payment-method-result-reason.enum.js';
import { PaymentMethodResult } from '../../types/payment-method-result.type.js';
import { PaymentMethodInvariantsService } from '../payment-method-invariants/payment-method-invariants.interface.service.js';
import { PaymentMethodResultNormalizationService } from '../payment-method-result-normalization/payment-method-result-normalization.interface.service.js';
import { PaymentMethodCashHandlingService } from './payment-method-cash-handling.interface.service.js';

export class PaymentMethodCashHandlingServiceImpl extends PaymentMethodCashHandlingService {
  constructor(
    private readonly invariants: PaymentMethodInvariantsService,
    private readonly normalization: PaymentMethodResultNormalizationService,
    private readonly paymentAmounts: PaymentAmountValidatorService,
  ) {
    super();
  }

  handleCashPayment(
    currentPayment: PaymentState,
    command: CashPaymentCommand,
    evidence: CashExecutionEvidence,
  ): PaymentMethodResult {
    this.validateCommand(command);
    this.validateCurrentPayment(currentPayment);
    this.invariants.validatePaymentIsProcessing(currentPayment);
    return this.interpretEvidence(currentPayment, command, evidence);
  }

  resolveCashPayment(
    currentPayment: PaymentState,
    originalCommand: CashPaymentCommand,
    evidence: CashExecutionEvidence,
  ): PaymentMethodResult {
    this.validateCommand(originalCommand);
    this.validateCurrentPayment(currentPayment);
    this.invariants.validatePaymentIsUncertain(currentPayment);
    return this.interpretEvidence(currentPayment, originalCommand, evidence);
  }

  private validateCommand(command: CashPaymentCommand): void {
    this.invariants.validatePaymentCommand(command);
    this.invariants.validateCashCommandHasOnlyKnownProperties(command);
    this.invariants.validateCommandPaymentId(command.paymentId);
    this.invariants.validateTenderedAmount(command.tenderedAmount);
  }

  private validateCurrentPayment(payment: PaymentState): void {
    this.invariants.validatePaymentState(payment);
    this.invariants.validateMethodMatchesPayment(payment, 'CASH');
  }

  /** Command against the payment, then evidence, then interpretation. */
  private interpretEvidence(
    payment: PaymentState,
    command: CashPaymentCommand,
    evidence: CashExecutionEvidence,
  ): PaymentMethodResult {
    this.invariants.validateCommandMatchesPayment(command, payment);
    this.invariants.validateTenderCoversRequiredAmount(
      payment,
      command.tenderedAmount,
    );
    this.validateEvidence(payment, evidence);
    return this.interpret(payment, command, evidence);
  }

  private validateEvidence(
    payment: PaymentState,
    evidence: CashExecutionEvidence,
  ): void {
    this.invariants.validateExecutionEvidence(evidence);
    this.invariants.validateCashEvidenceOutcome(evidence);
    this.invariants.validateCashEvidenceHasOnlyKnownProperties(evidence);
    this.invariants.validateEvidenceMatchesPayment(evidence, payment);
    if (evidence.outcome === 'COMPLETED') {
      this.invariants.validateConfirmedAmount(evidence.receivedAmount);
      this.invariants.validateConfirmedAmount(evidence.returnedChange);
    }
  }

  private interpret(
    payment: PaymentState,
    command: CashPaymentCommand,
    evidence: CashExecutionEvidence,
  ): PaymentMethodResult {
    switch (evidence.outcome) {
      case 'NOT_COLLECTED':
        return this.normalization.normalizeFailed(
          payment,
          PaymentMethodResultReason.CASH_NOT_COLLECTED,
        );
      case 'UNKNOWN':
        return this.normalization.normalizeUncertain(
          payment,
          PaymentMethodResultReason.CASH_OUTCOME_UNKNOWN,
        );
      case 'COMPLETED':
        return this.interpretCompleted(payment, command, evidence);
    }
  }

  private interpretCompleted(
    payment: PaymentState,
    command: CashPaymentCommand,
    evidence: Extract<CashExecutionEvidence, { outcome: 'COMPLETED' }>,
  ): PaymentMethodResult {
    const breakdown = this.paymentAmounts.calculateCashAmountBreakdown(
      payment.requiredAmount,
      command.tenderedAmount,
    );
    if (
      !this.invariants.confirmsCashReceipt(
        evidence.receivedAmount,
        command.tenderedAmount,
      )
    ) {
      return this.normalization.normalizeUncertain(
        payment,
        PaymentMethodResultReason.CASH_RECEIPT_MISMATCH,
      );
    }
    if (
      !this.invariants.confirmsReturnedChange(
        evidence.returnedChange,
        breakdown.requiredChangeAmount,
      )
    ) {
      return this.normalization.normalizeUncertain(
        payment,
        PaymentMethodResultReason.CASH_CHANGE_MISMATCH,
      );
    }
    return this.normalization.normalizeSucceeded(payment, {
      receivedAmount: breakdown.tenderedAmount,
      appliedAmount: breakdown.expectedAppliedAmount,
      changeAmount: breakdown.requiredChangeAmount,
    });
  }
}
