import { deepFreeze } from '../../../../../shared/utils/deep-freeze.utils.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleSummary } from '../../types/sale-summary.type.js';
import {
  buildSaleLineTotal,
  countProducts,
  sumLineTotals,
  sumQuantities,
} from '../../utils/sale-pricing-calculator.utils.js';
import { SalePricingInvariantsService } from '../sale-pricing-invariants/sale-pricing-invariants.interface.service.js';
import { SalePricingSummaryService } from './sale-pricing-summary.interface.service.js';

export class SalePricingSummaryServiceImpl extends SalePricingSummaryService {
  constructor(private readonly invariants: SalePricingInvariantsService) {
    super();
  }

  /** Validates the sale once, then computes every figure from it. */
  calculateSaleSummary(sale: SaleState): SaleSummary {
    this.invariants.validateSale(sale);
    return deepFreeze({
      saleId: sale.saleId,
      locationId: sale.locationId,
      currency: sale.currency,
      status: sale.status,
      lines: sale.items.map(buildSaleLineTotal),
      distinctProducts: countProducts(sale.items),
      totalQuantity: sumQuantities(sale.items),
      totalAmount: sumLineTotals(sale.items),
    });
  }
}
