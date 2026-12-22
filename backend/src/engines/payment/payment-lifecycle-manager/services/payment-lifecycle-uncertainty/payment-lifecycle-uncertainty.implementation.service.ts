import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import {
  UNCERTAIN_PAYMENT_STATUS,
  PAYMENT_RESULT_COMMAND_FIELDS,
} from '../../constants/payment-lifecycle-manager.constants.js';
import { MarkPaymentUncertainCommand } from '../../types/mark-payment-uncertain-command.type.js';
import { PaymentLifecycleResultValidationService } from '../payment-lifecycle-result-validation/payment-lifecycle-result-validation.interface.service.js';
import { PaymentLifecycleTransitionService } from '../payment-lifecycle-transition/payment-lifecycle-transition.interface.service.js';
import { PaymentLifecycleUncertaintyService } from './payment-lifecycle-uncertainty.interface.service.js';

export class PaymentLifecycleUncertaintyServiceImpl extends PaymentLifecycleUncertaintyService {
  constructor(
    private readonly transition: PaymentLifecycleTransitionService,
    private readonly resultValidation: PaymentLifecycleResultValidationService,
  ) {
    super();
  }

  markPaymentUncertain(
    currentPayment: PaymentState,
    command: MarkPaymentUncertainCommand,
  ): PaymentState {
    this.transition.assertPaymentIdentityMatches(
      currentPayment,
      command,
      PAYMENT_RESULT_COMMAND_FIELDS,
    );
    this.transition.assertPaymentTransitionAllowed(
      currentPayment,
      UNCERTAIN_PAYMENT_STATUS,
    );
    const { result } = command;
    this.resultValidation.assertPaymentResultMatches(currentPayment, result);
    this.resultValidation.assertResultSupportsStatus(
      result,
      UNCERTAIN_PAYMENT_STATUS,
    );
    return this.transition.transitionPayment(currentPayment, {
      status: UNCERTAIN_PAYMENT_STATUS,
      receivedAmount: result.receivedAmount,
      appliedAmount: result.appliedAmount,
      changeAmount: result.changeAmount,
    });
  }
}
