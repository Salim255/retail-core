import { INITIAL_SALE_STATUS } from '../../constants/sale-state.constants.js';
import { InvalidSaleStateError } from '../../errors/sale-state.errors.js';
import { NewSaleDefinition } from '../../types/new-sale-definition.type.js';
import { SaleState } from '../../types/sale-state.type.js';
import { SaleStateErrorCode } from '../../types/sale-state-error-code.enum.js';
import { SaleStateInvariantsService } from '../sale-state-invariants/sale-state-invariants.interface.service.js';
import { SaleStateCreationService } from './sale-state-creation.interface.service.js';
import { deepFreeze } from '../../../../../shared/utils/deep-freeze.utils.js';

export class SaleStateCreationServiceImpl extends SaleStateCreationService {
  constructor(private readonly invariants: SaleStateInvariantsService) {
    super();
  }

  createSaleState(definition: NewSaleDefinition): SaleState {
    if (typeof definition !== 'object' || definition === null) {
      throw new InvalidSaleStateError(SaleStateErrorCode.INVALID_SALE_STATE);
    }
    const state: SaleState = deepFreeze({
      saleId: definition.saleId,
      locationId: definition.locationId,
      cashierId: definition.cashierId,
      currency: definition.currency,
      customerId: null,
      status: INITIAL_SALE_STATUS,
      items: [],
    });
    this.invariants.validateSaleState(state);
    return state;
  }
}
