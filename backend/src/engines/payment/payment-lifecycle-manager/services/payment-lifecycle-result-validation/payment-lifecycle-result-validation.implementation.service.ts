import { PaymentMethodResult } from '../../../payment-method-handler/types/payment-method-result.type.js';
import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { PaymentStatus } from '../../../payment-state/types/payment-status.type.js';
import {
  REQUIRED_RESULT_OUTCOMES,
  SUCCEEDED_PAYMENT_STATUS,
} from '../../constants/payment-lifecycle-manager.constants.js';
import { PaymentLifecycleInvariantsService } from '../payment-lifecycle-invariants/payment-lifecycle-invariants.interface.service.js';
import { PaymentLifecycleResultValidationService } from './payment-lifecycle-result-validation.interface.service.js';

export class PaymentLifecycleResultValidationServiceImpl extends PaymentLifecycleResultValidationService {
  constructor(private readonly invariants: PaymentLifecycleInvariantsService) {
    super();
  }

  assertPaymentResultMatches(
    currentPayment: PaymentState,
    result: PaymentMethodResult,
  ): void {
    this.invariants.validatePaymentResult(result);
    this.invariants.validateResultPaymentIdMatches(currentPayment, result);
    this.invariants.validateResultAssociationsMatch(currentPayment, result);
    this.invariants.validateResultMethodMatches(currentPayment, result);
    this.invariants.validateResultRequiredAmountMatches(currentPayment, result);
    this.invariants.validateResultCurrencyMatches(currentPayment, result);
  }

  assertResultSupportsStatus(
    result: PaymentMethodResult,
    targetStatus: PaymentStatus,
  ): void {
    const expectedOutcome = REQUIRED_RESULT_OUTCOMES[targetStatus];
    if (expectedOutcome !== undefined) {
      this.invariants.validateResultOutcome(result, expectedOutcome);
    }
    if (targetStatus === SUCCEEDED_PAYMENT_STATUS) {
      this.invariants.validateResultHasNoReason(result);
    } else {
      this.invariants.validateResultHasReason(result);
    }
    this.invariants.validateResultAmountsForStatus(result, targetStatus);
  }
}
