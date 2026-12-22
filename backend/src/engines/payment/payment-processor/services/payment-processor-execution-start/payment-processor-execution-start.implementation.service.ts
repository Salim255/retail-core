import { CheckoutState } from '../../../../seles/checkout-manager/types/checkout-state.type.js';
import { SaleState } from '../../../../seles/sale-state/types/sale-state.type.js';
import { PaymentLifecycleManagerService } from '../../../payment-lifecycle-manager/services/payment-lifecycle-manager.interface.service.js';
import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { START_PAYMENT_COMMAND_FIELDS } from '../../constants/payment-processor.constants.js';
import { StartPaymentCommand } from '../../types/start-payment-command.type.js';
import { PaymentProcessorExecutionEligibilityService } from '../payment-processor-execution-eligibility/payment-processor-execution-eligibility.interface.service.js';
import { PaymentProcessorInvariantsService } from '../payment-processor-invariants/payment-processor-invariants.interface.service.js';
import { PaymentProcessorRetryProtectionService } from '../payment-processor-retry-protection/payment-processor-retry-protection.interface.service.js';
import { PaymentProcessorExecutionStartService } from './payment-processor-execution-start.interface.service.js';

export class PaymentProcessorExecutionStartServiceImpl extends PaymentProcessorExecutionStartService {
  constructor(
    private readonly invariants: PaymentProcessorInvariantsService,
    private readonly executionEligibility: PaymentProcessorExecutionEligibilityService,
    private readonly retryProtection: PaymentProcessorRetryProtectionService,
    private readonly paymentLifecycle: PaymentLifecycleManagerService,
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
    // 1. command
    this.invariants.validatePaymentCommand(command);
    this.invariants.validateCommandHasOnlyKnownProperties(
      command,
      START_PAYMENT_COMMAND_FIELDS,
    );
    this.invariants.validatePaymentId(command.paymentId);
    // 2. current payment
    this.invariants.validatePaymentState(currentPayment);
    this.invariants.validateCommandMatchesPayment(
      command.paymentId,
      currentPayment,
    );
    this.invariants.validatePaymentIsNotTerminal(currentPayment);
    this.invariants.validatePaymentCanStartExecution(currentPayment);
    // 3. eligibility
    this.executionEligibility.assertPaymentCanStart(
      currentPayment,
      sale,
      checkout,
      payments,
    );
    // 4. retry protection
    this.retryProtection.assertNoCompetingAttempt(currentPayment, payments);
    // 5. transition
    return this.paymentLifecycle.startPaymentProcessing(currentPayment, {
      paymentId: currentPayment.paymentId,
    });
  }
}
