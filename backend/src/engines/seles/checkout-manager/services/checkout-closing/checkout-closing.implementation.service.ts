import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { CheckoutState } from '../../types/checkout-state.type.js';
import { CheckoutStatus } from '../../types/checkout-status.type.js';
import { CheckoutInvariantsService } from '../checkout-invariants/checkout-invariants.interface.service.js';
import { CheckoutStateTransitionService } from '../checkout-state-transition/checkout-state-transition.interface.service.js';
import { CheckoutClosingService } from './checkout-closing.interface.service.js';

export class CheckoutClosingServiceImpl extends CheckoutClosingService {
  constructor(
    private readonly invariants: CheckoutInvariantsService,
    private readonly checkoutStateTransition: CheckoutStateTransitionService,
  ) {
    super();
  }

  validateCheckoutCanClose(sale: SaleState, checkout: CheckoutState): void {
    this.invariants.validateCheckoutIsPrepared(checkout);
    this.invariants.validateCheckoutBelongsToSale(sale, checkout);
    this.invariants.validateSaleIsPendingPayment(sale);
  }

  closeCheckout(
    checkout: CheckoutState,
    status: CheckoutStatus,
  ): CheckoutState {
    const {
      checkoutId: _checkoutId,
      saleId: _saleId,
      locationId: _locationId,
      ...fields
    } = checkout;
    return this.checkoutStateTransition.transitionCheckoutState(checkout, {
      ...fields,
      status,
    });
  }
}
