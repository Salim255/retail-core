import { SaleStateService } from '../../../sale-state/services/sale-state.interface.service.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleCreationRequest } from '../../types/sale-creation-request.type.js';
import { SaleChangeInvariantsService } from '../sale-change-invariants/sale-change-invariants.interface.service.js';
import { SaleIdValidationService } from '../sale-id-validation/sale-id-validation.interface.service.js';
import { SaleCreationService } from './sale-creation.interface.service.js';

export class SaleCreationServiceImpl extends SaleCreationService {
  constructor(
    private readonly changeInvariants: SaleChangeInvariantsService,
    private readonly saleIdValidation: SaleIdValidationService,
    private readonly saleState: SaleStateService,
  ) {
    super();
  }

  /** Request -> sale id valid and unique -> Sale State factory. */
  createSale(
    request: SaleCreationRequest,
    existingSales: readonly SaleState[],
  ): SaleState {
    this.changeInvariants.validateSaleCreationRequest(request);
    this.saleIdValidation.validateNewSaleId(request.saleId, existingSales);
    return this.saleState.createSaleState({
      saleId: request.saleId,
      locationId: request.locationId,
      cashierId: request.cashierId,
      currency: request.currency,
    });
  }
}
