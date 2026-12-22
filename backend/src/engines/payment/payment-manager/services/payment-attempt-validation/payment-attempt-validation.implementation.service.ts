import { CheckoutState } from '../../../../seles/checkout-manager/types/checkout-state.type.js';
import { PaymentState } from '../../../../payment/payment-state/types/payment-state.type.js';
import { filterCheckoutPayments } from '../../utils/payment-manager.utils.js';
import { PaymentManagerInvariantsService } from '../payment-manager-invariants/payment-manager-invariants.interface.service.js';
import { PaymentAttemptValidationService } from './payment-attempt-validation.interface.service.js';

export class PaymentAttemptValidationServiceImpl extends PaymentAttemptValidationService {
  constructor(private readonly invariants: PaymentManagerInvariantsService) {
    super();
  }

  assertPaymentAttemptAllowed(
    checkoutId: string,
    existingPayments: readonly PaymentState[],
  ): void {
    this.invariants.validateCheckoutId(checkoutId);
    this.invariants.validatePaymentCollection(existingPayments);
    const checkoutPayments = filterCheckoutPayments(
      existingPayments,
      checkoutId,
    );
    this.invariants.validateAtMostOneSuccessfulPayment(checkoutPayments);
    this.invariants.validateCheckoutIsNotPaid(checkoutPayments);
    this.invariants.validateNoUnresolvedPayment(checkoutPayments);
  }

  assertPaymentHistoryIsConsistent(
    checkout: CheckoutState,
    existingPayments: readonly PaymentState[],
  ): void {
    this.invariants.validatePaymentCollection(existingPayments);
    for (const payment of filterCheckoutPayments(
      existingPayments,
      checkout.checkoutId,
    )) {
      this.invariants.validatePaymentSaleMatchesCheckout(checkout, payment);
      this.invariants.validatePaymentAmountMatchesCheckout(checkout, payment);
      this.invariants.validatePaymentCurrencyMatchesCheckout(checkout, payment);
    }
  }
}
