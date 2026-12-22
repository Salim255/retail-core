import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { PaymentStatus } from '../../../payment-state/types/payment-status.type.js';
import { PaymentLifecycleInvariantsService } from '../payment-lifecycle-invariants/payment-lifecycle-invariants.interface.service.js';
import { PaymentLifecycleEligibilityService } from './payment-lifecycle-eligibility.interface.service.js';

export class PaymentLifecycleEligibilityServiceImpl extends PaymentLifecycleEligibilityService {
  constructor(private readonly invariants: PaymentLifecycleInvariantsService) {
    super();
  }

  canTransitionTo(
    currentPayment: PaymentState,
    targetStatus: PaymentStatus,
  ): boolean {
    this.invariants.validatePaymentState(currentPayment);
    this.invariants.validateTargetStatus(targetStatus);
    return this.invariants.canTransition(currentPayment.status, targetStatus);
  }

  isTerminalPayment(currentPayment: PaymentState): boolean {
    this.invariants.validatePaymentState(currentPayment);
    return this.invariants.isTerminalStatus(currentPayment.status);
  }

  isUnresolvedPayment(currentPayment: PaymentState): boolean {
    return !this.isTerminalPayment(currentPayment);
  }
}
