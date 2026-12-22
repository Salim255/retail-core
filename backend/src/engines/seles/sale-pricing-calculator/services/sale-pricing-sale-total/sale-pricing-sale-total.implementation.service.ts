import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { sumLineTotals } from '../../utils/sale-pricing-calculator.utils.js';
import { SalePricingInvariantsService } from '../sale-pricing-invariants/sale-pricing-invariants.interface.service.js';
import { SalePricingSaleTotalService } from './sale-pricing-sale-total.interface.service.js';

export class SalePricingSaleTotalServiceImpl extends SalePricingSaleTotalService {
  constructor(private readonly invariants: SalePricingInvariantsService) {
    super();
  }

  calculateSaleTotal(sale: SaleState): number {
    this.invariants.validateSale(sale);
    return sumLineTotals(sale.items);
  }
}
