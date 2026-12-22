import { INITIAL_CHECKOUT_STATUS } from '../../constants/checkout-manager.constants.js';
import { InvalidCheckoutStateError } from '../../errors/checkout-manager.errors.js';
import { CheckoutState } from '../../types/checkout-state.type.js';
import { CheckoutStateErrorCode } from '../../types/checkout-state-error-code.enum.js';
import { NewCheckoutDefinition } from '../../types/new-checkout-definition.type.js';
import { freezeCheckoutReservations } from '../../utils/checkout-manager.utils.js';
import { CheckoutStateInvariantsService } from '../checkout-state-invariants/checkout-state-invariants.interface.service.js';
import { CheckoutStateCreationService } from './checkout-state-creation.interface.service.js';

export class CheckoutStateCreationServiceImpl extends CheckoutStateCreationService {
  constructor(private readonly invariants: CheckoutStateInvariantsService) {
    super();
  }

  createCheckoutState(definition: NewCheckoutDefinition): CheckoutState {
    if (typeof definition !== 'object' || definition === null) {
      throw new InvalidCheckoutStateError(
        CheckoutStateErrorCode.INVALID_CHECKOUT_STATE,
      );
    }
    const state: CheckoutState = {
      checkoutId: definition.checkoutId,
      saleId: definition.saleId,
      locationId: definition.locationId,
      currency: definition.currency,
      requiredAmount: definition.requiredAmount,
      status: INITIAL_CHECKOUT_STATUS,
      reservations: definition.reservations,
    };
    this.invariants.validateCheckoutState(state);
    return Object.freeze({
      ...state,
      reservations: freezeCheckoutReservations(state.reservations),
    });
  }
}
