import { Module } from '@nestjs/common';
import { ProductStateModule } from '../product-state/product-state.module.js';
import { ProductStateTransitionService } from '../product-state/services/product-state-transition/product-state-transition.interface.service.js';
import { ProductStateService } from '../product-state/services/product-state.interface.service.js';
import { PriceCalculationServiceImpl } from './services/price-calculation/price-calculation.implementation.service.js';
import { PriceCalculationService } from './services/price-calculation/price-calculation.interface.service.js';
import { PricingInvariantsServiceImpl } from './services/pricing-invariants/pricing-invariants.implementation.service.js';
import { PricingInvariantsService } from './services/pricing-invariants/pricing-invariants.interface.service.js';
import { PricingManagerServiceImpl } from './services/pricing-manager.implementation.service.js';
import { PricingManagerService } from './services/pricing-manager.interface.service.js';
import { SellingPriceAdjustmentServiceImpl } from './services/selling-price-adjustment/selling-price-adjustment.implementation.service.js';
import { SellingPriceAdjustmentService } from './services/selling-price-adjustment/selling-price-adjustment.interface.service.js';
import { SellingPriceChangeServiceImpl } from './services/selling-price-change/selling-price-change.implementation.service.js';
import { SellingPriceChangeService } from './services/selling-price-change/selling-price-change.interface.service.js';

/**
 * NestJS wiring only; the pricing manager services themselves are
 * framework-independent, so dependencies are passed explicitly here.
 * Only the public contract is exported.
 */
@Module({
  imports: [ProductStateModule],
  providers: [
    {
      provide: PricingInvariantsService,
      useFactory: (productState: ProductStateService) =>
        new PricingInvariantsServiceImpl(productState),
      inject: [ProductStateService],
    },
    {
      provide: PriceCalculationService,
      useFactory: (
        invariants: PricingInvariantsService,
        productState: ProductStateService,
      ) => new PriceCalculationServiceImpl(invariants, productState),
      inject: [PricingInvariantsService, ProductStateService],
    },
    {
      provide: SellingPriceChangeService,
      useFactory: (
        invariants: PricingInvariantsService,
        transition: ProductStateTransitionService,
      ) => new SellingPriceChangeServiceImpl(invariants, transition),
      inject: [PricingInvariantsService, ProductStateTransitionService],
    },
    {
      provide: SellingPriceAdjustmentService,
      useFactory: (
        invariants: PricingInvariantsService,
        calculation: PriceCalculationService,
        change: SellingPriceChangeService,
      ) =>
        new SellingPriceAdjustmentServiceImpl(invariants, calculation, change),
      inject: [
        PricingInvariantsService,
        PriceCalculationService,
        SellingPriceChangeService,
      ],
    },
    {
      provide: PricingManagerService,
      useFactory: (
        change: SellingPriceChangeService,
        adjustment: SellingPriceAdjustmentService,
        calculation: PriceCalculationService,
      ) => new PricingManagerServiceImpl(change, adjustment, calculation),
      inject: [
        SellingPriceChangeService,
        SellingPriceAdjustmentService,
        PriceCalculationService,
      ],
    },
  ],
  exports: [PricingManagerService],
})
export class PricingManagerModule {}
