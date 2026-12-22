import { SaleStateService } from '../../../sale-state/services/sale-state.interface.service.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleInitiation } from '../../types/sale-initiation.type.js';
import { generateNextSaleId } from '../../utils/sale-manager.utils.js';
import { SaleChangeInvariantsService } from '../sale-change-invariants/sale-change-invariants.interface.service.js';
import { SaleCreationService } from './sale-creation.interface.service.js';

export class SaleCreationServiceImpl extends SaleCreationService {
  constructor(
    private readonly changeInvariants: SaleChangeInvariantsService,
    private readonly saleState: SaleStateService,
  ) {
    super();
  }

  /** Initiation -> existing sales -> next id -> new sale state. */
  createSale(
    initiation: SaleInitiation,
    existingSales: readonly SaleState[],
  ): SaleState {
    this.changeInvariants.validateSaleInitiation(initiation);
    this.changeInvariants.validateExistingSales(existingSales);
    return this.saleState.createSaleState({
      saleId: generateNextSaleId(existingSales),
      locationId: initiation.locationId,
      cashierId: initiation.cashierId,
      currency: initiation.currency,
    });
  }
}
