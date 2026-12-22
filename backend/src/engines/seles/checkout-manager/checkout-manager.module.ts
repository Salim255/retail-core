import { Module } from '@nestjs/common';
import { InventoryAvailabilityModule } from '../../inventory/inventory-availability/inventory-availability.module.js';
import { InventoryAvailabilityService } from '../../inventory/inventory-availability/services/inventory-availability.interface.service.js';
import { InventoryReservationModule } from '../../inventory/inventory-reservation/inventory-reservation.module.js';
import { InventoryReservationService } from '../../inventory/inventory-reservation/services/inventory-reservation.interface.service.js';
import { InventoryStockStateModule } from '../../inventory/inventory-stock-state/inventory-stock-state.module.js';
import { InventoryStockStateService } from '../../inventory/inventory-stock-state/services/inventory-stock-state.interface.service.js';
import { ProductStateModule } from '../../product-catalog/product-state/product-state.module.js';
import { ProductStateService } from '../../product-catalog/product-state/services/product-state.interface.service.js';
import { SaleLifecycleManagerModule } from '../sale-lifecycle-manager/sale-lifecycle-manager.module.js';
import { SaleLifecycleManagerService } from '../sale-lifecycle-manager/services/sale-lifecycle-manager.interface.service.js';
import { SalePricingCalculatorModule } from '../sale-pricing-calculator/sale-pricing-calculator.module.js';
import { SalePricingCalculatorService } from '../sale-pricing-calculator/services/sale-pricing-calculator.interface.service.js';
import { CheckoutInvariantsServiceImpl } from './services/checkout-invariants/checkout-invariants.implementation.service.js';
import { CheckoutInvariantsService } from './services/checkout-invariants/checkout-invariants.interface.service.js';
import { CheckoutManagerServiceImpl } from './services/checkout-manager.implementation.service.js';
import { CheckoutManagerService } from './services/checkout-manager.interface.service.js';
import { CheckoutPreparationServiceImpl } from './services/checkout-preparation/checkout-preparation.implementation.service.js';
import { CheckoutPreparationService } from './services/checkout-preparation/checkout-preparation.interface.service.js';
import { CheckoutProductRevalidationServiceImpl } from './services/checkout-product-revalidation/checkout-product-revalidation.implementation.service.js';
import { CheckoutProductRevalidationService } from './services/checkout-product-revalidation/checkout-product-revalidation.interface.service.js';
import { CheckoutStateCreationServiceImpl } from './services/checkout-state-creation/checkout-state-creation.implementation.service.js';
import { CheckoutStateCreationService } from './services/checkout-state-creation/checkout-state-creation.interface.service.js';
import { CheckoutStateInvariantsServiceImpl } from './services/checkout-state-invariants/checkout-state-invariants.implementation.service.js';
import { CheckoutStateInvariantsService } from './services/checkout-state-invariants/checkout-state-invariants.interface.service.js';
import { CheckoutStateTransitionServiceImpl } from './services/checkout-state-transition/checkout-state-transition.implementation.service.js';
import { CheckoutStateTransitionService } from './services/checkout-state-transition/checkout-state-transition.interface.service.js';
import { CheckoutStockAllocationServiceImpl } from './services/checkout-stock-allocation/checkout-stock-allocation.implementation.service.js';
import { CheckoutStockAllocationService } from './services/checkout-stock-allocation/checkout-stock-allocation.interface.service.js';

/**
 * NestJS wiring only; the checkout services themselves are
 * framework-independent, so dependencies are passed explicitly here.
 * Only the public contract is exported.
 */
@Module({
  imports: [
    ProductStateModule,
    InventoryStockStateModule,
    InventoryAvailabilityModule,
    InventoryReservationModule,
    SalePricingCalculatorModule,
    SaleLifecycleManagerModule,
  ],
  providers: [
    {
      provide: CheckoutStateInvariantsService,
      useClass: CheckoutStateInvariantsServiceImpl,
    },
    {
      provide: CheckoutStateCreationService,
      useFactory: (invariants: CheckoutStateInvariantsService) =>
        new CheckoutStateCreationServiceImpl(invariants),
      inject: [CheckoutStateInvariantsService],
    },
    {
      provide: CheckoutStateTransitionService,
      useFactory: (invariants: CheckoutStateInvariantsService) =>
        new CheckoutStateTransitionServiceImpl(invariants),
      inject: [CheckoutStateInvariantsService],
    },
    {
      provide: CheckoutInvariantsService,
      useFactory: (
        saleLifecycle: SaleLifecycleManagerService,
        checkoutStateInvariants: CheckoutStateInvariantsService,
        productState: ProductStateService,
        stockState: InventoryStockStateService,
        availability: InventoryAvailabilityService,
      ) =>
        new CheckoutInvariantsServiceImpl(
          saleLifecycle,
          checkoutStateInvariants,
          productState,
          stockState,
          availability,
        ),
      inject: [
        SaleLifecycleManagerService,
        CheckoutStateInvariantsService,
        ProductStateService,
        InventoryStockStateService,
        InventoryAvailabilityService,
      ],
    },
    {
      provide: CheckoutProductRevalidationService,
      useFactory: (invariants: CheckoutInvariantsService) =>
        new CheckoutProductRevalidationServiceImpl(invariants),
      inject: [CheckoutInvariantsService],
    },
    {
      provide: CheckoutStockAllocationService,
      useFactory: (
        invariants: CheckoutInvariantsService,
        inventoryReservation: InventoryReservationService,
      ) =>
        new CheckoutStockAllocationServiceImpl(
          invariants,
          inventoryReservation,
        ),
      inject: [CheckoutInvariantsService, InventoryReservationService],
    },
    {
      provide: CheckoutPreparationService,
      useFactory: (
        invariants: CheckoutInvariantsService,
        productRevalidation: CheckoutProductRevalidationService,
        stockAllocation: CheckoutStockAllocationService,
        salePricing: SalePricingCalculatorService,
        saleLifecycle: SaleLifecycleManagerService,
        checkoutStateCreation: CheckoutStateCreationService,
      ) =>
        new CheckoutPreparationServiceImpl(
          invariants,
          productRevalidation,
          stockAllocation,
          salePricing,
          saleLifecycle,
          checkoutStateCreation,
        ),
      inject: [
        CheckoutInvariantsService,
        CheckoutProductRevalidationService,
        CheckoutStockAllocationService,
        SalePricingCalculatorService,
        SaleLifecycleManagerService,
        CheckoutStateCreationService,
      ],
    },
    {
      provide: CheckoutManagerService,
      useFactory: (preparation: CheckoutPreparationService) =>
        new CheckoutManagerServiceImpl(preparation),
      inject: [CheckoutPreparationService],
    },
  ],
  exports: [CheckoutManagerService],
})
export class CheckoutManagerModule {}
