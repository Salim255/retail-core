import { Module } from '@nestjs/common';
import { SaleStateModule } from '../sale-state/sale-state.module.js';
import { SaleStateService } from '../sale-state/services/sale-state.interface.service.js';
import { SalePricingCalculatorServiceImpl } from './services/sale-pricing-calculator.implementation.service.js';
import { SalePricingCalculatorService } from './services/sale-pricing-calculator.interface.service.js';
import { SalePricingDistinctProductsServiceImpl } from './services/sale-pricing-distinct-products/sale-pricing-distinct-products.implementation.service.js';
import { SalePricingDistinctProductsService } from './services/sale-pricing-distinct-products/sale-pricing-distinct-products.interface.service.js';
import { SalePricingInvariantsServiceImpl } from './services/sale-pricing-invariants/sale-pricing-invariants.implementation.service.js';
import { SalePricingInvariantsService } from './services/sale-pricing-invariants/sale-pricing-invariants.interface.service.js';
import { SalePricingLineTotalServiceImpl } from './services/sale-pricing-line-total/sale-pricing-line-total.implementation.service.js';
import { SalePricingLineTotalService } from './services/sale-pricing-line-total/sale-pricing-line-total.interface.service.js';
import { SalePricingSaleTotalServiceImpl } from './services/sale-pricing-sale-total/sale-pricing-sale-total.implementation.service.js';
import { SalePricingSaleTotalService } from './services/sale-pricing-sale-total/sale-pricing-sale-total.interface.service.js';
import { SalePricingSummaryServiceImpl } from './services/sale-pricing-summary/sale-pricing-summary.implementation.service.js';
import { SalePricingSummaryService } from './services/sale-pricing-summary/sale-pricing-summary.interface.service.js';
import { SalePricingTotalQuantityServiceImpl } from './services/sale-pricing-total-quantity/sale-pricing-total-quantity.implementation.service.js';
import { SalePricingTotalQuantityService } from './services/sale-pricing-total-quantity/sale-pricing-total-quantity.interface.service.js';

/**
 * NestJS wiring only; the sale pricing calculator services themselves are
 * framework-independent, so dependencies are passed explicitly here.
 * Only the public contract is exported.
 */
@Module({
  imports: [SaleStateModule],
  providers: [
    {
      provide: SalePricingInvariantsService,
      useFactory: (saleState: SaleStateService) =>
        new SalePricingInvariantsServiceImpl(saleState),
      inject: [SaleStateService],
    },
    {
      provide: SalePricingLineTotalService,
      useFactory: (invariants: SalePricingInvariantsService) =>
        new SalePricingLineTotalServiceImpl(invariants),
      inject: [SalePricingInvariantsService],
    },
    {
      provide: SalePricingSaleTotalService,
      useFactory: (invariants: SalePricingInvariantsService) =>
        new SalePricingSaleTotalServiceImpl(invariants),
      inject: [SalePricingInvariantsService],
    },
    {
      provide: SalePricingTotalQuantityService,
      useFactory: (invariants: SalePricingInvariantsService) =>
        new SalePricingTotalQuantityServiceImpl(invariants),
      inject: [SalePricingInvariantsService],
    },
    {
      provide: SalePricingDistinctProductsService,
      useFactory: (invariants: SalePricingInvariantsService) =>
        new SalePricingDistinctProductsServiceImpl(invariants),
      inject: [SalePricingInvariantsService],
    },
    {
      provide: SalePricingSummaryService,
      useFactory: (invariants: SalePricingInvariantsService) =>
        new SalePricingSummaryServiceImpl(invariants),
      inject: [SalePricingInvariantsService],
    },
    {
      provide: SalePricingCalculatorService,
      useFactory: (
        lineTotal: SalePricingLineTotalService,
        saleTotal: SalePricingSaleTotalService,
        totalQuantity: SalePricingTotalQuantityService,
        distinctProducts: SalePricingDistinctProductsService,
        summary: SalePricingSummaryService,
      ) =>
        new SalePricingCalculatorServiceImpl(
          lineTotal,
          saleTotal,
          totalQuantity,
          distinctProducts,
          summary,
        ),
      inject: [
        SalePricingLineTotalService,
        SalePricingSaleTotalService,
        SalePricingTotalQuantityService,
        SalePricingDistinctProductsService,
        SalePricingSummaryService,
      ],
    },
  ],
  exports: [SalePricingCalculatorService],
})
export class SalePricingCalculatorModule {}
