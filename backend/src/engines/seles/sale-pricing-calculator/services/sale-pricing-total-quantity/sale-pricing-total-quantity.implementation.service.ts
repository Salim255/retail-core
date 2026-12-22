import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { sumQuantities } from '../../utils/sale-pricing-calculator.utils.js';
import { SalePricingInvariantsService } from '../sale-pricing-invariants/sale-pricing-invariants.interface.service.js';
import { SalePricingTotalQuantityService } from './sale-pricing-total-quantity.interface.service.js';

export class SalePricingTotalQuantityServiceImpl extends SalePricingTotalQuantityService {
  constructor(private readonly invariants: SalePricingInvariantsService) {
    super();
  }

  calculateTotalQuantity(sale: SaleState): number {
    this.invariants.validateSale(sale);
    return sumQuantities(sale.items);
  }
}
