import { PaymentMethodHandlerService } from '../../../payment-method-handler/services/payment-method-handler.interface.service.js';
import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { PAYMENT_EVIDENCE_COMMAND_FIELDS } from '../../constants/payment-processor.constants.js';
import { PaymentResolutionEvidence } from '../../types/payment-resolution-evidence.type.js';
import { PaymentResolutionResult } from '../../types/payment-resolution-result.type.js';
import { ResolvePaymentCommand } from '../../types/resolve-payment-command.type.js';
import {
  preserveEvidence,
  toInspectionInput,
} from '../../utils/payment-processor.utils.js';
import { PaymentProcessorInvariantsService } from '../payment-processor-invariants/payment-processor-invariants.interface.service.js';
import { PaymentProcessorOutcomeRoutingService } from '../payment-processor-outcome-routing/payment-processor-outcome-routing.interface.service.js';
import { PaymentProcessorUncertaintyResolutionService } from './payment-processor-uncertainty-resolution.interface.service.js';

export class PaymentProcessorUncertaintyResolutionServiceImpl extends PaymentProcessorUncertaintyResolutionService {
  constructor(
    private readonly invariants: PaymentProcessorInvariantsService,
    private readonly paymentMethodHandler: PaymentMethodHandlerService,
    private readonly outcomeRouting: PaymentProcessorOutcomeRoutingService,
  ) {
    super();
  }

  resolvePayment(
    currentPayment: PaymentState,
    command: ResolvePaymentCommand,
  ): PaymentResolutionResult {
    // 1. command and evidence
    this.invariants.validatePaymentCommand(command);
    this.invariants.validateCommandHasOnlyKnownProperties(
      command,
      PAYMENT_EVIDENCE_COMMAND_FIELDS,
    );
    this.invariants.validatePaymentId(command.paymentId);
    this.validateEvidence(command.evidence);
    // 2. current payment
    this.invariants.validatePaymentState(currentPayment);
    this.invariants.validateCommandMatchesPayment(
      command.paymentId,
      currentPayment,
    );
    this.invariants.validatePaymentIsNotTerminal(currentPayment);
    this.invariants.validatePaymentIsUncertain(currentPayment);
    // 3. the evidence belongs to the original attempt
    this.invariants.validateResolutionEvidenceMatchesPayment(
      command.evidence,
      currentPayment,
    );
    this.invariants.validateOriginalExecutionWasUncertain(
      this.paymentMethodHandler.resolvePaymentMethod(
        currentPayment,
        command.evidence.originalExecution,
      ),
    );
    // 4. the inspection of that same operation
    const methodResult = this.paymentMethodHandler.resolvePaymentMethod(
      currentPayment,
      toInspectionInput(command.evidence),
    );
    // 5. lifecycle transition, if the outcome is now established
    const payment = this.outcomeRouting.applyResolutionOutcome(
      currentPayment,
      methodResult,
    );
    return Object.freeze({
      payment,
      methodResult,
      evidence: preserveEvidence(command.evidence),
      resolved: this.invariants.isResolvingOutcome(methodResult),
    });
  }

  private validateEvidence(evidence: PaymentResolutionEvidence): void {
    this.invariants.validateResolutionEvidence(evidence);
    this.invariants.validateResolutionEvidenceHasOnlyKnownProperties(evidence);
    this.invariants.validateOriginalExecution(evidence.originalExecution);
    this.invariants.validateInspectionEvidence(evidence.inspectionEvidence);
  }
}
