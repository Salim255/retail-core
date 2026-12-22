import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { CARD_CHANGE_AMOUNT } from '../../constants/payment-method-handler.constants.js';
import { CardExecutionEvidence } from '../../types/card-execution-evidence.type.js';
import { CardPaymentCommand } from '../../types/card-payment-command.type.js';
import { PaymentMethodResultReason } from '../../types/payment-method-result-reason.enum.js';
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
    // command
    this.invariants.validatePaymentCommand(command);
    this.invariants.validateCardCommandHasOnlyKnownProperties(command);
    this.invariants.validateCommandPaymentId(command.paymentId);
    // current payment
    this.invariants.validatePaymentState(currentPayment);
    this.invariants.validateMethodMatchesPayment(currentPayment, 'CARD');
    this.invariants.validatePaymentIsProcessing(currentPayment);
    // command against the payment
    this.invariants.validateCommandMatchesPayment(command, currentPayment);
    // evidence
    this.validateEvidence(currentPayment, evidence);
    // interpretation
    return this.interpret(currentPayment, evidence);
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
    if (!this.invariants.confirmsChargedCurrency(evidence.currency, payment)) {
      return this.normalization.normalizeUncertain(
        payment,
        PaymentMethodResultReason.CARD_CHARGE_CURRENCY_MISMATCH,
      );
    }
    if (
      !this.invariants.confirmsChargedAmount(evidence.chargedAmount, payment)
    ) {
      return this.normalization.normalizeUncertain(
        payment,
        PaymentMethodResultReason.CARD_CHARGE_AMOUNT_MISMATCH,
      );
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
