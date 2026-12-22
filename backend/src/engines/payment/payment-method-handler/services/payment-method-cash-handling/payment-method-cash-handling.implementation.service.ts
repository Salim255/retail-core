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
    // command
    this.invariants.validatePaymentCommand(command);
    this.invariants.validateCashCommandHasOnlyKnownProperties(command);
    this.invariants.validateCommandPaymentId(command.paymentId);
    this.invariants.validateTenderedAmount(command.tenderedAmount);
    // current payment
    this.invariants.validatePaymentState(currentPayment);
    this.invariants.validateMethodMatchesPayment(currentPayment, 'CASH');
    this.invariants.validatePaymentIsProcessing(currentPayment);
    // command against the payment
    this.invariants.validateCommandMatchesPayment(command, currentPayment);
    this.invariants.validateTenderCoversRequiredAmount(
      currentPayment,
      command.tenderedAmount,
    );
    // evidence
    this.validateEvidence(currentPayment, evidence);
    // interpretation
    return this.interpret(currentPayment, command, evidence);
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
