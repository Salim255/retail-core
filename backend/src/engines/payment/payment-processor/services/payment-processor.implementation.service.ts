import { CheckoutState } from '../../../seles/checkout-manager/types/checkout-state.type.js';
import { SaleState } from '../../../seles/sale-state/types/sale-state.type.js';
import { PaymentState } from '../../payment-state/types/payment-state.type.js';
import { CheckoutPaymentAssessment } from '../types/checkout-payment-assessment.type.js';
import { PaymentProcessingResult } from '../types/payment-processing-result.type.js';
import { PaymentResolutionResult } from '../types/payment-resolution-result.type.js';
import { ProcessPaymentOutcomeCommand } from '../types/process-payment-outcome-command.type.js';
import { ResolvePaymentCommand } from '../types/resolve-payment-command.type.js';
import { StartPaymentCommand } from '../types/start-payment-command.type.js';
import { PaymentProcessorCheckoutAssessmentService } from './payment-processor-checkout-assessment/payment-processor-checkout-assessment.interface.service.js';
import { PaymentProcessorExecutionStartService } from './payment-processor-execution-start/payment-processor-execution-start.interface.service.js';
import { PaymentProcessorOutcomeProcessingService } from './payment-processor-outcome-processing/payment-processor-outcome-processing.interface.service.js';
import { PaymentProcessorUncertaintyResolutionService } from './payment-processor-uncertainty-resolution/payment-processor-uncertainty-resolution.interface.service.js';
import { PaymentProcessorService } from './payment-processor.interface.service.js';

export class PaymentProcessorServiceImpl extends PaymentProcessorService {
  constructor(
    private readonly executionStart: PaymentProcessorExecutionStartService,
    private readonly outcomeProcessing: PaymentProcessorOutcomeProcessingService,
    private readonly uncertaintyResolution: PaymentProcessorUncertaintyResolutionService,
    private readonly checkoutAssessment: PaymentProcessorCheckoutAssessmentService,
  ) {
    super();
  }

  startPayment(
    currentPayment: PaymentState,
    command: StartPaymentCommand,
    sale: SaleState,
    checkout: CheckoutState,
    payments: readonly PaymentState[],
  ): PaymentState {
    return this.executionStart.startPayment(
      currentPayment,
      command,
      sale,
      checkout,
      payments,
    );
  }

  processPaymentOutcome(
    currentPayment: PaymentState,
    command: ProcessPaymentOutcomeCommand,
  ): PaymentProcessingResult {
    return this.outcomeProcessing.processPaymentOutcome(
      currentPayment,
      command,
    );
  }

  resolvePayment(
    currentPayment: PaymentState,
    command: ResolvePaymentCommand,
  ): PaymentResolutionResult {
    return this.uncertaintyResolution.resolvePayment(currentPayment, command);
  }

  assessCheckoutPayment(
    checkout: CheckoutState,
    payments: readonly PaymentState[],
  ): CheckoutPaymentAssessment {
    return this.checkoutAssessment.assessCheckoutPayment(checkout, payments);
  }
}
