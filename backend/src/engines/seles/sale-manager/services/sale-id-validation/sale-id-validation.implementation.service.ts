import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleChangeInvariantsService } from '../sale-change-invariants/sale-change-invariants.interface.service.js';
import { SaleIdValidationService } from './sale-id-validation.interface.service.js';

export class SaleIdValidationServiceImpl extends SaleIdValidationService {
  constructor(private readonly changeInvariants: SaleChangeInvariantsService) {
    super();
  }

  validateNewSaleId(saleId: string, existingSales: readonly SaleState[]): void {
    this.changeInvariants.assertSaleIdIsValid(saleId);
    this.changeInvariants.assertSalesCollectionIsValid(existingSales);
    this.changeInvariants.assertSaleIdIsUnique(saleId, existingSales);
  }

  validateSaleIdIsPermanent(before: SaleState, after: SaleState): void {
    this.changeInvariants.assertSaleIdIsPermanent(before, after);
  }
}
