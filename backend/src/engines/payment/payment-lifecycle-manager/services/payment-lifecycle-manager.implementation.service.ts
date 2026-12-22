import { PaymentState } from '../../payment-state/types/payment-state.type.js';
import { PaymentStatus } from '../../payment-state/types/payment-status.type.js';
import { CancelPaymentCommand } from '../types/cancel-payment-command.type.js';
import { MarkPaymentFailedCommand } from '../types/mark-payment-failed-command.type.js';
import { MarkPaymentSucceededCommand } from '../types/mark-payment-succeeded-command.type.js';
import { MarkPaymentUncertainCommand } from '../types/mark-payment-uncertain-command.type.js';
import { StartPaymentProcessingCommand } from '../types/start-payment-processing-command.type.js';
import { PaymentLifecycleCancellationService } from './payment-lifecycle-cancellation/payment-lifecycle-cancellation.interface.service.js';
import { PaymentLifecycleEligibilityService } from './payment-lifecycle-eligibility/payment-lifecycle-eligibility.interface.service.js';
import { PaymentLifecycleFailureService } from './payment-lifecycle-failure/payment-lifecycle-failure.interface.service.js';
import { PaymentLifecycleManagerService } from './payment-lifecycle-manager.interface.service.js';
import { PaymentLifecycleProcessingStartService } from './payment-lifecycle-processing-start/payment-lifecycle-processing-start.interface.service.js';
import { PaymentLifecycleSuccessService } from './payment-lifecycle-success/payment-lifecycle-success.interface.service.js';
import { PaymentLifecycleUncertaintyService } from './payment-lifecycle-uncertainty/payment-lifecycle-uncertainty.interface.service.js';

export class PaymentLifecycleManagerServiceImpl extends PaymentLifecycleManagerService {
  constructor(
    private readonly processingStart: PaymentLifecycleProcessingStartService,
    private readonly success: PaymentLifecycleSuccessService,
    private readonly failure: PaymentLifecycleFailureService,
    private readonly uncertainty: PaymentLifecycleUncertaintyService,
    private readonly cancellation: PaymentLifecycleCancellationService,
    private readonly eligibility: PaymentLifecycleEligibilityService,
  ) {
    super();
  }

  startPaymentProcessing(
    currentPayment: PaymentState,
    command: StartPaymentProcessingCommand,
  ): PaymentState {
    return this.processingStart.startPaymentProcessing(currentPayment, command);
  }

  markPaymentSucceeded(
    currentPayment: PaymentState,
    command: MarkPaymentSucceededCommand,
  ): PaymentState {
    return this.success.markPaymentSucceeded(currentPayment, command);
  }

  markPaymentFailed(
    currentPayment: PaymentState,
    command: MarkPaymentFailedCommand,
  ): PaymentState {
    return this.failure.markPaymentFailed(currentPayment, command);
  }

  markPaymentUncertain(
    currentPayment: PaymentState,
    command: MarkPaymentUncertainCommand,
  ): PaymentState {
    return this.uncertainty.markPaymentUncertain(currentPayment, command);
  }

  cancelPayment(
    currentPayment: PaymentState,
    command: CancelPaymentCommand,
  ): PaymentState {
    return this.cancellation.cancelPayment(currentPayment, command);
  }

  canTransitionTo(
    currentPayment: PaymentState,
    targetStatus: PaymentStatus,
  ): boolean {
    return this.eligibility.canTransitionTo(currentPayment, targetStatus);
  }

  isTerminalPayment(currentPayment: PaymentState): boolean {
    return this.eligibility.isTerminalPayment(currentPayment);
  }

  isUnresolvedPayment(currentPayment: PaymentState): boolean {
    return this.eligibility.isUnresolvedPayment(currentPayment);
  }
}
