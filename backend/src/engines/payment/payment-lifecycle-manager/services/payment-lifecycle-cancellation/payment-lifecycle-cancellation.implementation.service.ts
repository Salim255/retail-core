import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import {
  CANCELLED_PAYMENT_STATUS,
  PAYMENT_ID_COMMAND_FIELDS,
} from '../../constants/payment-lifecycle-manager.constants.js';
import { CancelPaymentCommand } from '../../types/cancel-payment-command.type.js';
import { PaymentLifecycleTransitionService } from '../payment-lifecycle-transition/payment-lifecycle-transition.interface.service.js';
import { PaymentLifecycleCancellationService } from './payment-lifecycle-cancellation.interface.service.js';

export class PaymentLifecycleCancellationServiceImpl extends PaymentLifecycleCancellationService {
  constructor(private readonly transition: PaymentLifecycleTransitionService) {
    super();
  }

  cancelPayment(
    currentPayment: PaymentState,
    command: CancelPaymentCommand,
  ): PaymentState {
    this.transition.assertPaymentIdentityMatches(
      currentPayment,
      command,
      PAYMENT_ID_COMMAND_FIELDS,
    );
    this.transition.assertPaymentTransitionAllowed(
      currentPayment,
      CANCELLED_PAYMENT_STATUS,
    );
    return this.transition.transitionPayment(currentPayment, {
      status: CANCELLED_PAYMENT_STATUS,
    });
  }
}
