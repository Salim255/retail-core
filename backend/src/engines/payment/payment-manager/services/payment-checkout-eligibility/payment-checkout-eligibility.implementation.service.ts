import { CheckoutState } from '../../../../seles/checkout-manager/types/checkout-state.type.js';
import { SaleState } from '../../../../seles/sale-state/types/sale-state.type.js';
import { PaymentManagerInvariantsService } from '../payment-manager-invariants/payment-manager-invariants.interface.service.js';
import { PaymentCheckoutEligibilityService } from './payment-checkout-eligibility.interface.service.js';

export class PaymentCheckoutEligibilityServiceImpl extends PaymentCheckoutEligibilityService {
  constructor(private readonly invariants: PaymentManagerInvariantsService) {
    super();
  }

  assertCheckoutIsPayable(
    currentSale: SaleState,
    currentCheckout: CheckoutState,
  ): void {
    this.invariants.validateSaleState(currentSale);
    this.invariants.validateCheckoutState(currentCheckout);
    this.invariants.validateCheckoutBelongsToSale(currentSale, currentCheckout);
    this.invariants.validateSaleIsPendingPayment(currentSale);
    this.invariants.validateCheckoutIsPrepared(currentCheckout);
    this.invariants.validatePaymentIsRequired(currentCheckout);
    this.invariants.validateCheckoutAmountMatchesSale(
      currentSale,
      currentCheckout,
    );
    this.invariants.validateCurrenciesMatch(currentSale, currentCheckout);
    this.invariants.validateCheckoutCurrencyIsPayable(currentCheckout);
  }
}
