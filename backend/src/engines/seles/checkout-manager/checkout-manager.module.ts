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
import { CheckoutAbandonmentServiceImpl } from './services/checkout-abandonment/checkout-abandonment.implementation.service.js';
import { CheckoutAbandonmentService } from './services/checkout-abandonment/checkout-abandonment.interface.service.js';
import { CheckoutCancellationServiceImpl } from './services/checkout-cancellation/checkout-cancellation.implementation.service.js';
import { CheckoutCancellationService } from './services/checkout-cancellation/checkout-cancellation.interface.service.js';
import { CheckoutClosingServiceImpl } from './services/checkout-closing/checkout-closing.implementation.service.js';
import { CheckoutClosingService } from './services/checkout-closing/checkout-closing.interface.service.js';
import { CheckoutCompletionServiceImpl } from './services/checkout-completion/checkout-completion.implementation.service.js';
import { CheckoutCompletionService } from './services/checkout-completion/checkout-completion.interface.service.js';
import { CheckoutStockFulfillmentServiceImpl } from './services/checkout-stock-fulfillment/checkout-stock-fulfillment.implementation.service.js';
import { CheckoutStockFulfillmentService } from './services/checkout-stock-fulfillment/checkout-stock-fulfillment.interface.service.js';
import { CheckoutStockReleaseServiceImpl } from './services/checkout-stock-release/checkout-stock-release.implementation.service.js';
import { CheckoutStockReleaseService } from './services/checkout-stock-release/checkout-stock-release.interface.service.js';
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
 * Exports the public contract, plus the Checkout State invariants for the
 * Payment Engine, which validates checkouts before payment.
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
      provide: CheckoutStockFulfillmentService,
      useFactory: (
        invariants: CheckoutInvariantsService,
        inventoryReservation: InventoryReservationService,
      ) =>
        new CheckoutStockFulfillmentServiceImpl(
          invariants,
          inventoryReservation,
        ),
      inject: [CheckoutInvariantsService, InventoryReservationService],
    },
    {
      provide: CheckoutStockReleaseService,
      useFactory: (
        invariants: CheckoutInvariantsService,
        inventoryReservation: InventoryReservationService,
      ) =>
        new CheckoutStockReleaseServiceImpl(invariants, inventoryReservation),
      inject: [CheckoutInvariantsService, InventoryReservationService],
    },
    {
      provide: CheckoutClosingService,
      useFactory: (
        invariants: CheckoutInvariantsService,
        checkoutStateTransition: CheckoutStateTransitionService,
      ) => new CheckoutClosingServiceImpl(invariants, checkoutStateTransition),
      inject: [CheckoutInvariantsService, CheckoutStateTransitionService],
    },
    {
      provide: CheckoutCompletionService,
      useFactory: (
        invariants: CheckoutInvariantsService,
        checkoutClosing: CheckoutClosingService,
        stockFulfillment: CheckoutStockFulfillmentService,
        saleLifecycle: SaleLifecycleManagerService,
      ) =>
        new CheckoutCompletionServiceImpl(
          invariants,
          checkoutClosing,
          stockFulfillment,
          saleLifecycle,
        ),
      inject: [
        CheckoutInvariantsService,
        CheckoutClosingService,
        CheckoutStockFulfillmentService,
        SaleLifecycleManagerService,
      ],
    },
    {
      provide: CheckoutAbandonmentService,
      useFactory: (
        checkoutClosing: CheckoutClosingService,
        stockRelease: CheckoutStockReleaseService,
        saleLifecycle: SaleLifecycleManagerService,
      ) =>
        new CheckoutAbandonmentServiceImpl(
          checkoutClosing,
          stockRelease,
          saleLifecycle,
        ),
      inject: [
        CheckoutClosingService,
        CheckoutStockReleaseService,
        SaleLifecycleManagerService,
      ],
    },
    {
      provide: CheckoutCancellationService,
      useFactory: (
        checkoutClosing: CheckoutClosingService,
        stockRelease: CheckoutStockReleaseService,
        saleLifecycle: SaleLifecycleManagerService,
      ) =>
        new CheckoutCancellationServiceImpl(
          checkoutClosing,
          stockRelease,
          saleLifecycle,
        ),
      inject: [
        CheckoutClosingService,
        CheckoutStockReleaseService,
        SaleLifecycleManagerService,
      ],
    },
    {
      provide: CheckoutManagerService,
      useFactory: (
        preparation: CheckoutPreparationService,
        completion: CheckoutCompletionService,
        abandonment: CheckoutAbandonmentService,
        cancellation: CheckoutCancellationService,
      ) =>
        new CheckoutManagerServiceImpl(
          preparation,
          completion,
          abandonment,
          cancellation,
        ),
      inject: [
        CheckoutPreparationService,
        CheckoutCompletionService,
        CheckoutAbandonmentService,
        CheckoutCancellationService,
      ],
    },
  ],
  exports: [CheckoutManagerService, CheckoutStateInvariantsService],
})
export class CheckoutManagerModule {}
