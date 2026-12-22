import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import {
  SUCCEEDED_PAYMENT_STATUS,
  PAYMENT_RESULT_COMMAND_FIELDS,
} from '../../constants/payment-lifecycle-manager.constants.js';
import { MarkPaymentSucceededCommand } from '../../types/mark-payment-succeeded-command.type.js';
import { PaymentLifecycleResultValidationService } from '../payment-lifecycle-result-validation/payment-lifecycle-result-validation.interface.service.js';
import { PaymentLifecycleTransitionService } from '../payment-lifecycle-transition/payment-lifecycle-transition.interface.service.js';
import { PaymentLifecycleSuccessService } from './payment-lifecycle-success.interface.service.js';

export class PaymentLifecycleSuccessServiceImpl extends PaymentLifecycleSuccessService {
  constructor(
    private readonly transition: PaymentLifecycleTransitionService,
    private readonly resultValidation: PaymentLifecycleResultValidationService,
  ) {
    super();
  }

  markPaymentSucceeded(
    currentPayment: PaymentState,
    command: MarkPaymentSucceededCommand,
  ): PaymentState {
    this.transition.assertPaymentIdentityMatches(
      currentPayment,
      command,
      PAYMENT_RESULT_COMMAND_FIELDS,
    );
    this.transition.assertPaymentTransitionAllowed(
      currentPayment,
      SUCCEEDED_PAYMENT_STATUS,
    );
    const { result } = command;
    this.resultValidation.assertPaymentResultMatches(currentPayment, result);
    this.resultValidation.assertResultSupportsStatus(
      result,
      SUCCEEDED_PAYMENT_STATUS,
    );
    return this.transition.transitionPayment(currentPayment, {
      status: SUCCEEDED_PAYMENT_STATUS,
      receivedAmount: result.receivedAmount,
      appliedAmount: result.appliedAmount,
      changeAmount: result.changeAmount,
    });
  }
}
