import { CheckoutState } from '../../../../seles/checkout-manager/types/checkout-state.type.js';
import { SaleState } from '../../../../seles/sale-state/types/sale-state.type.js';
import { PaymentManagerService } from '../../../payment-manager/services/payment-manager.interface.service.js';
import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { PaymentProcessorInvariantsService } from '../payment-processor-invariants/payment-processor-invariants.interface.service.js';
import { PaymentProcessorExecutionEligibilityService } from './payment-processor-execution-eligibility.interface.service.js';

export class PaymentProcessorExecutionEligibilityServiceImpl extends PaymentProcessorExecutionEligibilityService {
  constructor(
    private readonly invariants: PaymentProcessorInvariantsService,
    private readonly paymentManager: PaymentManagerService,
  ) {
    super();
  }

  assertPaymentCanStart(
    currentPayment: PaymentState,
    sale: SaleState,
    checkout: CheckoutState,
    payments: readonly PaymentState[],
  ): void {
    // the authoritative attempt
    this.invariants.validatePaymentIsInCollection(currentPayment, payments);
    this.invariants.validatePaymentIsAuthoritative(currentPayment, payments);
    // the checkout and sale
    this.paymentManager.assertCheckoutIsPayable(sale, checkout);
    // the attempt against them
    this.invariants.validatePaymentBelongsToCheckout(checkout, currentPayment);
    this.paymentManager.assertPaymentHistoryIsConsistent(checkout, payments);
  }
}
