import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleLineTotal } from '../../types/sale-line-total.type.js';
import { buildSaleLineTotal } from '../../utils/sale-pricing-calculator.utils.js';
import { SalePricingInvariantsService } from '../sale-pricing-invariants/sale-pricing-invariants.interface.service.js';
import { SalePricingLineTotalService } from './sale-pricing-line-total.interface.service.js';

export class SalePricingLineTotalServiceImpl extends SalePricingLineTotalService {
  constructor(private readonly invariants: SalePricingInvariantsService) {
    super();
  }

  calculateLineTotal(sale: SaleState, saleItemId: string): SaleLineTotal {
    return buildSaleLineTotal(
      this.invariants.validateSaleItemExists(sale, saleItemId),
    );
  }
}
