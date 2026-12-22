import { PaymentMethodHandlerService } from '../../../payment-method-handler/services/payment-method-handler.interface.service.js';
import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { PAYMENT_EVIDENCE_COMMAND_FIELDS } from '../../constants/payment-processor.constants.js';
import { PaymentProcessingResult } from '../../types/payment-processing-result.type.js';
import { ProcessPaymentOutcomeCommand } from '../../types/process-payment-outcome-command.type.js';
import { preserveEvidence } from '../../utils/payment-processor.utils.js';
import { PaymentProcessorInvariantsService } from '../payment-processor-invariants/payment-processor-invariants.interface.service.js';
import { PaymentProcessorOutcomeRoutingService } from '../payment-processor-outcome-routing/payment-processor-outcome-routing.interface.service.js';
import { PaymentProcessorOutcomeProcessingService } from './payment-processor-outcome-processing.interface.service.js';

export class PaymentProcessorOutcomeProcessingServiceImpl extends PaymentProcessorOutcomeProcessingService {
  constructor(
    private readonly invariants: PaymentProcessorInvariantsService,
    private readonly paymentMethodHandler: PaymentMethodHandlerService,
    private readonly outcomeRouting: PaymentProcessorOutcomeRoutingService,
  ) {
    super();
  }

  processPaymentOutcome(
    currentPayment: PaymentState,
    command: ProcessPaymentOutcomeCommand,
  ): PaymentProcessingResult {
    // 1. command
    this.invariants.validatePaymentCommand(command);
    this.invariants.validateCommandHasOnlyKnownProperties(
      command,
      PAYMENT_EVIDENCE_COMMAND_FIELDS,
    );
    this.invariants.validatePaymentId(command.paymentId);
    this.invariants.validateExecutionEvidence(command.evidence);
    // 2. current payment
    this.invariants.validatePaymentState(currentPayment);
    this.invariants.validateCommandMatchesPayment(
      command.paymentId,
      currentPayment,
    );
    this.invariants.validatePaymentIsNotTerminal(currentPayment);
    this.invariants.validatePaymentIsProcessing(currentPayment);
    // 3. evidence -> normalized result
    const methodResult = this.paymentMethodHandler.handlePaymentMethod(
      currentPayment,
      command.evidence,
    );
    // 4. lifecycle transition
    const payment = this.outcomeRouting.applyExecutionOutcome(
      currentPayment,
      methodResult,
    );
    return Object.freeze({
      payment,
      methodResult,
      evidence: preserveEvidence(command.evidence),
    });
  }
}
