import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { countProducts } from '../../utils/sale-pricing-calculator.utils.js';
import { SalePricingInvariantsService } from '../sale-pricing-invariants/sale-pricing-invariants.interface.service.js';
import { SalePricingDistinctProductsService } from './sale-pricing-distinct-products.interface.service.js';

export class SalePricingDistinctProductsServiceImpl extends SalePricingDistinctProductsService {
  constructor(private readonly invariants: SalePricingInvariantsService) {
    super();
  }

  countDistinctProducts(sale: SaleState): number {
    this.invariants.validateSale(sale);
    return countProducts(sale.items);
  }
}
