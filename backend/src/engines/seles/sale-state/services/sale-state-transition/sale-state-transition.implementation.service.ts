import {
  ALLOWED_SALE_STATUS_TRANSITIONS,
  MODIFIABLE_SALE_STATUSES,
} from '../../constants/sale-state.constants.js';
import { InvalidSaleStateError } from '../../errors/sale-state.errors.js';
import { ProposedSaleState } from '../../types/proposed-sale-state.type.js';
import { SaleState } from '../../types/sale-state.type.js';
import { SaleStateErrorCode } from '../../types/sale-state-error-code.enum.js';
import {
  areSaleItemsEqual,
  freezeSaleItems,
} from '../../utils/sale-state.utils.js';
import { SaleStateInvariantsService } from '../sale-state-invariants/sale-state-invariants.interface.service.js';
import { SaleStateTransitionService } from './sale-state-transition.interface.service.js';

export class SaleStateTransitionServiceImpl extends SaleStateTransitionService {
  constructor(private readonly invariants: SaleStateInvariantsService) {
    super();
  }

  /** Current valid -> next valid -> currency -> customer -> status -> items. */
  transitionSaleState(
    current: SaleState,
    proposed: ProposedSaleState,
  ): SaleState {
    this.invariants.validateSaleState(current);
    if (typeof proposed !== 'object' || proposed === null) {
      throw new InvalidSaleStateError(SaleStateErrorCode.INVALID_SALE_STATE);
    }
    const next: SaleState = {
      saleId: current.saleId,
      locationId: current.locationId,
      cashierId: current.cashierId,
      currency: proposed.currency,
      customerId: proposed.customerId,
      status: proposed.status,
      items: proposed.items,
    };
    this.invariants.validateSaleState(next);

    if (next.currency !== current.currency) {
      throw new InvalidSaleStateError(
        SaleStateErrorCode.CURRENCY_CHANGE_NOT_ALLOWED,
      );
    }
    if (
      next.customerId !== current.customerId &&
      !MODIFIABLE_SALE_STATUSES.includes(current.status)
    ) {
      throw new InvalidSaleStateError(
        SaleStateErrorCode.CUSTOMER_CHANGE_NOT_ALLOWED,
      );
    }
    if (
      next.status !== current.status &&
      !ALLOWED_SALE_STATUS_TRANSITIONS[current.status].includes(next.status)
    ) {
      throw new InvalidSaleStateError(
        SaleStateErrorCode.STATUS_TRANSITION_NOT_ALLOWED,
      );
    }
    if (
      !MODIFIABLE_SALE_STATUSES.includes(current.status) &&
      !areSaleItemsEqual(current.items, next.items)
    ) {
      throw new InvalidSaleStateError(
        SaleStateErrorCode.ITEMS_CHANGE_NOT_ALLOWED,
      );
    }
    return Object.freeze({ ...next, items: freezeSaleItems(next.items) });
  }
}
