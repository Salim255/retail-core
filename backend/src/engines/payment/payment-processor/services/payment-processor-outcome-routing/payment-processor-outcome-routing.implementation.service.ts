import { PaymentLifecycleManagerService } from '../../../payment-lifecycle-manager/services/payment-lifecycle-manager.interface.service.js';
import { PaymentMethodResult } from '../../../payment-method-handler/types/payment-method-result.type.js';
import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { PaymentProcessorInvariantsService } from '../payment-processor-invariants/payment-processor-invariants.interface.service.js';
import { PaymentProcessorOutcomeRoutingService } from './payment-processor-outcome-routing.interface.service.js';

export class PaymentProcessorOutcomeRoutingServiceImpl extends PaymentProcessorOutcomeRoutingService {
  constructor(
    private readonly invariants: PaymentProcessorInvariantsService,
    private readonly paymentLifecycle: PaymentLifecycleManagerService,
  ) {
    super();
  }

  applyExecutionOutcome(
    currentPayment: PaymentState,
    methodResult: PaymentMethodResult,
  ): PaymentState {
    this.invariants.validateMethodOutcome(methodResult);
    const command = Object.freeze({
      paymentId: currentPayment.paymentId,
      result: methodResult,
    });
    switch (methodResult.outcome) {
      case 'SUCCEEDED':
        return this.paymentLifecycle.markPaymentSucceeded(
          currentPayment,
          command,
        );
      case 'FAILED':
        return this.paymentLifecycle.markPaymentFailed(currentPayment, command);
      case 'UNCERTAIN':
        return this.paymentLifecycle.markPaymentUncertain(
          currentPayment,
          command,
        );
    }
  }

  applyResolutionOutcome(
    currentPayment: PaymentState,
    methodResult: PaymentMethodResult,
  ): PaymentState {
    this.invariants.validateMethodOutcome(methodResult);
    if (!this.invariants.isResolvingOutcome(methodResult)) {
      return currentPayment;
    }
    return this.applyExecutionOutcome(currentPayment, methodResult);
  }
}
