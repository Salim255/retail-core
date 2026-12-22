import { SaleState } from '../../sale-state/types/sale-state.type.js';
import { SaleLineTotal } from '../types/sale-line-total.type.js';
import { SaleSummary } from '../types/sale-summary.type.js';
import { SalePricingCalculatorService } from './sale-pricing-calculator.interface.service.js';
import { SalePricingDistinctProductsService } from './sale-pricing-distinct-products/sale-pricing-distinct-products.interface.service.js';
import { SalePricingLineTotalService } from './sale-pricing-line-total/sale-pricing-line-total.interface.service.js';
import { SalePricingSaleTotalService } from './sale-pricing-sale-total/sale-pricing-sale-total.interface.service.js';
import { SalePricingSummaryService } from './sale-pricing-summary/sale-pricing-summary.interface.service.js';
import { SalePricingTotalQuantityService } from './sale-pricing-total-quantity/sale-pricing-total-quantity.interface.service.js';

/** Public entry point: delegates each operation to its sub-service. */
export class SalePricingCalculatorServiceImpl extends SalePricingCalculatorService {
  constructor(
    private readonly lineTotal: SalePricingLineTotalService,
    private readonly saleTotal: SalePricingSaleTotalService,
    private readonly totalQuantity: SalePricingTotalQuantityService,
    private readonly distinctProducts: SalePricingDistinctProductsService,
    private readonly summary: SalePricingSummaryService,
  ) {
    super();
  }

  calculateLineTotal(sale: SaleState, saleItemId: string): SaleLineTotal {
    return this.lineTotal.calculateLineTotal(sale, saleItemId);
  }

  calculateSaleTotal(sale: SaleState): number {
    return this.saleTotal.calculateSaleTotal(sale);
  }

  calculateTotalQuantity(sale: SaleState): number {
    return this.totalQuantity.calculateTotalQuantity(sale);
  }

  countDistinctProducts(sale: SaleState): number {
    return this.distinctProducts.countDistinctProducts(sale);
  }

  calculateSaleSummary(sale: SaleState): SaleSummary {
    return this.summary.calculateSaleSummary(sale);
  }
}
