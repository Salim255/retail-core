import { ALLOWED_CHECKOUT_STATUS_TRANSITIONS } from '../../constants/checkout-manager.constants.js';
import { InvalidCheckoutStateError } from '../../errors/checkout-manager.errors.js';
import { CheckoutState } from '../../types/checkout-state.type.js';
import { CheckoutStateErrorCode } from '../../types/checkout-state-error-code.enum.js';
import { ProposedCheckoutState } from '../../types/proposed-checkout-state.type.js';
import {
  areCheckoutReservationsEqual,
  freezeCheckoutReservations,
} from '../../utils/checkout-manager.utils.js';
import { CheckoutStateInvariantsService } from '../checkout-state-invariants/checkout-state-invariants.interface.service.js';
import { CheckoutStateTransitionService } from './checkout-state-transition.interface.service.js';

export class CheckoutStateTransitionServiceImpl extends CheckoutStateTransitionService {
  constructor(private readonly invariants: CheckoutStateInvariantsService) {
    super();
  }

  /** Current valid -> next valid -> currency -> amount -> reservations -> status. */
  transitionCheckoutState(
    current: CheckoutState,
    proposed: ProposedCheckoutState,
  ): CheckoutState {
    this.invariants.validateCheckoutState(current);
    if (typeof proposed !== 'object' || proposed === null) {
      this.fail(CheckoutStateErrorCode.INVALID_CHECKOUT_STATE);
    }
    const next: CheckoutState = {
      checkoutId: current.checkoutId,
      saleId: current.saleId,
      locationId: current.locationId,
      currency: proposed.currency,
      requiredAmount: proposed.requiredAmount,
      status: proposed.status,
      reservations: proposed.reservations,
    };
    this.invariants.validateCheckoutState(next);
    if (next.currency !== current.currency) {
      this.fail(CheckoutStateErrorCode.CURRENCY_CHANGE_NOT_ALLOWED);
    }
    if (next.requiredAmount !== current.requiredAmount) {
      this.fail(CheckoutStateErrorCode.REQUIRED_AMOUNT_CHANGE_NOT_ALLOWED);
    }
    if (
      !areCheckoutReservationsEqual(current.reservations, next.reservations)
    ) {
      this.fail(CheckoutStateErrorCode.RESERVATIONS_CHANGE_NOT_ALLOWED);
    }
    if (
      next.status !== current.status &&
      !ALLOWED_CHECKOUT_STATUS_TRANSITIONS[current.status].includes(next.status)
    ) {
      this.fail(CheckoutStateErrorCode.STATUS_TRANSITION_NOT_ALLOWED);
    }
    return Object.freeze({
      ...next,
      reservations: freezeCheckoutReservations(next.reservations),
    });
  }

  private fail(code: CheckoutStateErrorCode): never {
    throw new InvalidCheckoutStateError(code);
  }
}
