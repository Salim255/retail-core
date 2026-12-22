import { PaymentManagerService } from '../../../payment-manager/services/payment-manager.interface.service.js';
import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { excludePayment } from '../../utils/payment-processor.utils.js';
import { PaymentProcessorInvariantsService } from '../payment-processor-invariants/payment-processor-invariants.interface.service.js';
import { PaymentProcessorRetryProtectionService } from './payment-processor-retry-protection.interface.service.js';

export class PaymentProcessorRetryProtectionServiceImpl extends PaymentProcessorRetryProtectionService {
  constructor(
    private readonly invariants: PaymentProcessorInvariantsService,
    private readonly paymentManager: PaymentManagerService,
  ) {
    super();
  }

  assertNoCompetingAttempt(
    currentPayment: PaymentState,
    payments: readonly PaymentState[],
  ): void {
    this.paymentManager.assertPaymentAttemptAllowed(
      currentPayment.checkoutId,
      excludePayment(payments, currentPayment.paymentId),
    );
  }

  assertCheckoutPaymentsAreSafe(
    checkoutPayments: readonly PaymentState[],
  ): void {
    this.invariants.validateAtMostOneUnresolvedPayment(checkoutPayments);
    this.invariants.validateNoUnresolvedPaymentBesideSuccess(checkoutPayments);
  }
}
