import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import {
  PROCESSING_PAYMENT_STATUS,
  PAYMENT_ID_COMMAND_FIELDS,
} from '../../constants/payment-lifecycle-manager.constants.js';
import { StartPaymentProcessingCommand } from '../../types/start-payment-processing-command.type.js';
import { PaymentLifecycleTransitionService } from '../payment-lifecycle-transition/payment-lifecycle-transition.interface.service.js';
import { PaymentLifecycleProcessingStartService } from './payment-lifecycle-processing-start.interface.service.js';

export class PaymentLifecycleProcessingStartServiceImpl extends PaymentLifecycleProcessingStartService {
  constructor(private readonly transition: PaymentLifecycleTransitionService) {
    super();
  }

  startPaymentProcessing(
    currentPayment: PaymentState,
    command: StartPaymentProcessingCommand,
  ): PaymentState {
    this.transition.assertPaymentIdentityMatches(
      currentPayment,
      command,
      PAYMENT_ID_COMMAND_FIELDS,
    );
    this.transition.assertPaymentTransitionAllowed(
      currentPayment,
      PROCESSING_PAYMENT_STATUS,
    );
    return this.transition.transitionPayment(currentPayment, {
      status: PROCESSING_PAYMENT_STATUS,
    });
  }
}
