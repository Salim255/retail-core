import { NewSaleDefinition } from '../types/new-sale-definition.type.js';
import { SaleIdentity } from '../types/sale-identity.type.js';
import { SaleItemTotal } from '../types/sale-item-total.type.js';
import { SaleState } from '../types/sale-state.type.js';
import { SaleStateCreationService } from './sale-state-creation/sale-state-creation.interface.service.js';
import { SaleStateIdentityService } from './sale-state-identity/sale-state-identity.interface.service.js';
import { SaleStateInvariantsService } from './sale-state-invariants/sale-state-invariants.interface.service.js';
import { SaleStateTotalsService } from './sale-state-totals/sale-state-totals.interface.service.js';
import { SaleStateService } from './sale-state.interface.service.js';

/** Public entry point: delegates each operation to its sub-service. */
export class SaleStateServiceImpl extends SaleStateService {
  constructor(
    private readonly invariants: SaleStateInvariantsService,
    private readonly creation: SaleStateCreationService,
    private readonly identity: SaleStateIdentityService,
    private readonly totals: SaleStateTotalsService,
  ) {
    super();
  }

  createSaleState(definition: NewSaleDefinition): SaleState {
    return this.creation.createSaleState(definition);
  }

  validateSaleState(state: SaleState): void {
    this.invariants.validateSaleState(state);
  }

  getSaleIdentity(state: SaleState): SaleIdentity {
    return this.identity.getSaleIdentity(state);
  }

  calculateSaleItemTotals(state: SaleState): readonly SaleItemTotal[] {
    return this.totals.calculateSaleItemTotals(state);
  }

  calculateSaleTotal(state: SaleState): number {
    return this.totals.calculateSaleTotal(state);
  }

  countSaleUnits(state: SaleState): number {
    return this.totals.countSaleUnits(state);
  }
}
