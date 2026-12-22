import { SaleStateService } from '../../../sale-state/services/sale-state.interface.service.js';
import { SaleItemState } from '../../../sale-state/types/sale-item-state.type.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { isNonBlankString } from '../../../sale-state/utils/sale-state.utils.js';
import { InvalidSalePricingRequestError } from '../../errors/sale-pricing-calculator.errors.js';
import { SalePricingErrorCode } from '../../types/sale-pricing-error-code.enum.js';
import { SalePricingInvariantsService } from './sale-pricing-invariants.interface.service.js';

export class SalePricingInvariantsServiceImpl extends SalePricingInvariantsService {
  constructor(private readonly saleState: SaleStateService) {
    super();
  }

  validateSale(sale: SaleState): void {
    this.saleState.validateSaleState(sale);
  }

  validateSaleItemExists(sale: SaleState, saleItemId: string): SaleItemState {
    this.validateSale(sale);
    if (!isNonBlankString(saleItemId)) {
      this.fail(SalePricingErrorCode.INVALID_SALE_ITEM_ID);
    }
    const item = sale.items.find((line) => line.saleItemId === saleItemId);
    if (item === undefined) {
      this.fail(SalePricingErrorCode.SALE_ITEM_NOT_FOUND);
    }
    return item;
  }

  private fail(code: SalePricingErrorCode): never {
    throw new InvalidSalePricingRequestError(code);
  }
}
