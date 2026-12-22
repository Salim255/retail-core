import { PaymentStateTransitionService } from '../../../payment-state/services/payment-state-transition/payment-state-transition.interface.service.js';
import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { PaymentStateChanges } from '../../../payment-state/types/payment-state-changes.type.js';
import { PaymentStatus } from '../../../payment-state/types/payment-status.type.js';
import {
  PaymentLifecycleCommand,
  PaymentLifecycleInvariantsService,
} from '../payment-lifecycle-invariants/payment-lifecycle-invariants.interface.service.js';
import { PaymentLifecycleTransitionService } from './payment-lifecycle-transition.interface.service.js';

export class PaymentLifecycleTransitionServiceImpl extends PaymentLifecycleTransitionService {
  constructor(
    private readonly invariants: PaymentLifecycleInvariantsService,
    private readonly paymentStateTransition: PaymentStateTransitionService,
  ) {
    super();
  }

  assertPaymentIdentityMatches(
    currentPayment: PaymentState,
    command: PaymentLifecycleCommand,
    commandFields: readonly string[],
  ): void {
    this.invariants.validateLifecycleCommand(command);
    this.invariants.validateCommandHasOnlyFields(command, commandFields);
    this.invariants.validateCommandPaymentId(command.paymentId);
    this.invariants.validatePaymentState(currentPayment);
    this.invariants.validateCommandMatchesPayment(command, currentPayment);
  }

  assertPaymentTransitionAllowed(
    currentPayment: PaymentState,
    targetStatus: PaymentStatus,
  ): void {
    this.invariants.validateTransitionAllowed(currentPayment, targetStatus);
  }

  transitionPayment(
    currentPayment: PaymentState,
    changes: PaymentStateChanges,
  ): PaymentState {
    return this.paymentStateTransition.transitionPaymentState(
      currentPayment,
      changes,
    );
  }
}
