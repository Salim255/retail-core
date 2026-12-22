import { CheckoutState } from '../../../../seles/checkout-manager/types/checkout-state.type.js';
import { UNCONFIRMED_AMOUNT } from '../../../payment-amount-validator/constants/payment-amount-validator.constants.js';
import { PaymentManagerService } from '../../../payment-manager/services/payment-manager.interface.service.js';
import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { CheckoutPaymentAssessment } from '../../types/checkout-payment-assessment.type.js';
import { PaymentProcessorInvariantsService } from '../payment-processor-invariants/payment-processor-invariants.interface.service.js';
import { PaymentProcessorRetryProtectionService } from '../payment-processor-retry-protection/payment-processor-retry-protection.interface.service.js';
import { PaymentProcessorCheckoutAssessmentService } from './payment-processor-checkout-assessment.interface.service.js';

export class PaymentProcessorCheckoutAssessmentServiceImpl extends PaymentProcessorCheckoutAssessmentService {
  constructor(
    private readonly invariants: PaymentProcessorInvariantsService,
    private readonly paymentManager: PaymentManagerService,
    private readonly retryProtection: PaymentProcessorRetryProtectionService,
  ) {
    super();
  }

  assessCheckoutPayment(
    checkout: CheckoutState,
    payments: readonly PaymentState[],
  ): CheckoutPaymentAssessment {
    // 1. checkout
    this.invariants.validateCheckoutState(checkout);
    // 2. the checkout's authoritative attempts
    const checkoutPayments = this.paymentManager.getCheckoutPayments(
      checkout.checkoutId,
      payments,
    );
    // 3. integrity
    this.invariants.validateZeroTotalCheckoutHasNoPayments(
      checkout,
      checkoutPayments,
    );
    this.paymentManager.assertPaymentHistoryIsConsistent(checkout, payments);
    const successfulPayment =
      this.paymentManager.findSuccessfulCheckoutPayment(
        checkout.checkoutId,
        payments,
      ) ?? null;
    this.retryProtection.assertCheckoutPaymentsAreSafe(checkoutPayments);
    const unresolvedPayment =
      checkoutPayments.find((payment) =>
        this.invariants.isUnresolvedPayment(payment),
      ) ?? null;
    // 4. condition
    return Object.freeze({
      checkoutId: checkout.checkoutId,
      saleId: checkout.saleId,
      currency: checkout.currency,
      requiredAmount: checkout.requiredAmount,
      condition: this.invariants.determinePaymentCondition(
        checkout,
        successfulPayment,
        unresolvedPayment,
      ),
      confirmedAppliedAmount:
        successfulPayment?.appliedAmount ?? UNCONFIRMED_AMOUNT,
      successfulPaymentId: successfulPayment?.paymentId ?? null,
      unresolvedPaymentId: unresolvedPayment?.paymentId ?? null,
    });
  }
}
