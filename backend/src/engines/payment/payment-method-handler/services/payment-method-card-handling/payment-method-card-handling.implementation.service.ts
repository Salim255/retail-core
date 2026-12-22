import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { CARD_CHANGE_AMOUNT } from '../../../payment-amount-validator/constants/payment-amount-validator.constants.js';
import { CardExecutionEvidence } from '../../types/card-execution-evidence.type.js';
import { CardPaymentCommand } from '../../types/card-payment-command.type.js';
import { PaymentMethodResult } from '../../types/payment-method-result.type.js';
import { PaymentMethodInvariantsService } from '../payment-method-invariants/payment-method-invariants.interface.service.js';
import { PaymentMethodResultNormalizationService } from '../payment-method-result-normalization/payment-method-result-normalization.interface.service.js';
import { PaymentMethodCardHandlingService } from './payment-method-card-handling.interface.service.js';

export class PaymentMethodCardHandlingServiceImpl extends PaymentMethodCardHandlingService {
  constructor(
    private readonly invariants: PaymentMethodInvariantsService,
    private readonly normalization: PaymentMethodResultNormalizationService,
  ) {
    super();
  }

  handleCardPayment(
    currentPayment: PaymentState,
    command: CardPaymentCommand,
    evidence: CardExecutionEvidence,
  ): PaymentMethodResult {
    this.validateCommand(command);
    this.validateCurrentPayment(currentPayment);
    this.invariants.validatePaymentIsProcessing(currentPayment);
    return this.interpretEvidence(currentPayment, command, evidence);
  }

  resolveCardPayment(
    currentPayment: PaymentState,
    originalCommand: CardPaymentCommand,
    evidence: CardExecutionEvidence,
  ): PaymentMethodResult {
    this.validateCommand(originalCommand);
    this.validateCurrentPayment(currentPayment);
    this.invariants.validatePaymentIsUncertain(currentPayment);
    return this.interpretEvidence(currentPayment, originalCommand, evidence);
  }

  private validateCommand(command: CardPaymentCommand): void {
    this.invariants.validatePaymentCommand(command);
    this.invariants.validateCardCommandHasOnlyKnownProperties(command);
    this.invariants.validateCommandPaymentId(command.paymentId);
  }

  private validateCurrentPayment(payment: PaymentState): void {
    this.invariants.validatePaymentState(payment);
    this.invariants.validateMethodMatchesPayment(payment, 'CARD');
  }

  /** Command against the payment, then evidence, then interpretation. */
  private interpretEvidence(
    payment: PaymentState,
    command: CardPaymentCommand,
    evidence: CardExecutionEvidence,
  ): PaymentMethodResult {
    this.invariants.validateCommandMatchesPayment(command, payment);
    this.validateEvidence(payment, evidence);
    return this.interpret(payment, evidence);
  }

  private validateEvidence(
    payment: PaymentState,
    evidence: CardExecutionEvidence,
  ): void {
    this.invariants.validateExecutionEvidence(evidence);
    this.invariants.validateCardEvidenceOutcome(evidence);
    this.invariants.validateCardEvidenceHasOnlyKnownProperties(evidence);
    this.invariants.validateEvidenceMatchesPayment(evidence, payment);
    if (evidence.outcome === 'APPROVED') {
      this.invariants.validateConfirmedAmount(evidence.chargedAmount);
      this.invariants.validateConfirmedCurrency(evidence.currency);
    } else {
      this.invariants.validateEvidenceReason(evidence.reason);
    }
  }

  private interpret(
    payment: PaymentState,
    evidence: CardExecutionEvidence,
  ): PaymentMethodResult {
    switch (evidence.outcome) {
      case 'DECLINED':
        return this.normalization.normalizeFailed(payment, evidence.reason);
      case 'UNKNOWN':
        return this.normalization.normalizeUncertain(payment, evidence.reason);
      case 'APPROVED':
        return this.interpretApproved(payment, evidence);
    }
  }

  private interpretApproved(
    payment: PaymentState,
    evidence: Extract<CardExecutionEvidence, { outcome: 'APPROVED' }>,
  ): PaymentMethodResult {
    const discrepancy = this.invariants.findCardChargeDiscrepancy(
      evidence.chargedAmount,
      evidence.currency,
      payment,
    );
    if (discrepancy !== null) {
      return this.normalization.normalizeUncertain(payment, discrepancy);
    }
    // CARD-05: the requested charge is the required amount.
    const requestedCharge = payment.requiredAmount;
    return this.normalization.normalizeSucceeded(payment, {
      receivedAmount: requestedCharge,
      appliedAmount: requestedCharge,
      changeAmount: CARD_CHANGE_AMOUNT,
    });
  }
}
