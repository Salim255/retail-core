import { SaleIdentity } from '../../types/sale-identity.type.js';
import { SaleState } from '../../types/sale-state.type.js';
import { SaleStateInvariantsService } from '../sale-state-invariants/sale-state-invariants.interface.service.js';
import { SaleStateIdentityService } from './sale-state-identity.interface.service.js';

export class SaleStateIdentityServiceImpl extends SaleStateIdentityService {
  constructor(private readonly invariants: SaleStateInvariantsService) {
    super();
  }

  getSaleIdentity(state: SaleState): SaleIdentity {
    this.invariants.validateSaleState(state);
    return Object.freeze({
      saleId: state.saleId,
      locationId: state.locationId,
      cashierId: state.cashierId,
    });
  }
}
