import { Module } from '@nestjs/common';
import { InventoryAvailabilityModule } from '../../inventory/inventory-availability/inventory-availability.module.js';
import { InventoryAvailabilityService } from '../../inventory/inventory-availability/services/inventory-availability.interface.service.js';
import { InventoryStockStateModule } from '../../inventory/inventory-stock-state/inventory-stock-state.module.js';
import { InventoryStockStateService } from '../../inventory/inventory-stock-state/services/inventory-stock-state.interface.service.js';
import { ProductStateModule } from '../../product-catalog/product-state/product-state.module.js';
import { ProductStateService } from '../../product-catalog/product-state/services/product-state.interface.service.js';
import { SaleStateModule } from '../sale-state/sale-state.module.js';
import { SaleStateTransitionService } from '../sale-state/services/sale-state-transition/sale-state-transition.interface.service.js';
import { SaleStateService } from '../sale-state/services/sale-state.interface.service.js';
import { SaleItemAdditionServiceImpl } from './services/sale-item-addition/sale-item-addition.implementation.service.js';
import { SaleItemAdditionService } from './services/sale-item-addition/sale-item-addition.interface.service.js';
import { SaleItemClearingServiceImpl } from './services/sale-item-clearing/sale-item-clearing.implementation.service.js';
import { SaleItemClearingService } from './services/sale-item-clearing/sale-item-clearing.interface.service.js';
import { SaleItemInvariantsServiceImpl } from './services/sale-item-invariants/sale-item-invariants.implementation.service.js';
import { SaleItemInvariantsService } from './services/sale-item-invariants/sale-item-invariants.interface.service.js';
import { SaleItemManagerServiceImpl } from './services/sale-item-manager.implementation.service.js';
import { SaleItemManagerService } from './services/sale-item-manager.interface.service.js';
import { SaleItemQuantityUpdateServiceImpl } from './services/sale-item-quantity-update/sale-item-quantity-update.implementation.service.js';
import { SaleItemQuantityUpdateService } from './services/sale-item-quantity-update/sale-item-quantity-update.interface.service.js';
import { SaleItemRemovalServiceImpl } from './services/sale-item-removal/sale-item-removal.implementation.service.js';
import { SaleItemRemovalService } from './services/sale-item-removal/sale-item-removal.interface.service.js';

/** Dependencies shared by the operation sub-services. */
const SALE_ITEM_OPERATION_DEPENDENCIES = [
  SaleItemInvariantsService,
  SaleStateTransitionService,
];

/**
 * NestJS wiring only; the sale item manager services themselves are
 * framework-independent, so dependencies are passed explicitly here.
 * Only the public contract is exported.
 */
@Module({
  imports: [
    SaleStateModule,
    ProductStateModule,
    InventoryStockStateModule,
    InventoryAvailabilityModule,
  ],
  providers: [
    {
      provide: SaleItemInvariantsService,
      useFactory: (
        saleState: SaleStateService,
        productState: ProductStateService,
        stockState: InventoryStockStateService,
        availability: InventoryAvailabilityService,
      ) =>
        new SaleItemInvariantsServiceImpl(
          saleState,
          productState,
          stockState,
          availability,
        ),
      inject: [
        SaleStateService,
        ProductStateService,
        InventoryStockStateService,
        InventoryAvailabilityService,
      ],
    },
    {
      provide: SaleItemAdditionService,
      useFactory: (
        invariants: SaleItemInvariantsService,
        transition: SaleStateTransitionService,
      ) => new SaleItemAdditionServiceImpl(invariants, transition),
      inject: SALE_ITEM_OPERATION_DEPENDENCIES,
    },
    {
      provide: SaleItemQuantityUpdateService,
      useFactory: (
        invariants: SaleItemInvariantsService,
        transition: SaleStateTransitionService,
      ) => new SaleItemQuantityUpdateServiceImpl(invariants, transition),
      inject: SALE_ITEM_OPERATION_DEPENDENCIES,
    },
    {
      provide: SaleItemRemovalService,
      useFactory: (
        invariants: SaleItemInvariantsService,
        transition: SaleStateTransitionService,
      ) => new SaleItemRemovalServiceImpl(invariants, transition),
      inject: SALE_ITEM_OPERATION_DEPENDENCIES,
    },
    {
      provide: SaleItemClearingService,
      useFactory: (
        invariants: SaleItemInvariantsService,
        transition: SaleStateTransitionService,
      ) => new SaleItemClearingServiceImpl(invariants, transition),
      inject: SALE_ITEM_OPERATION_DEPENDENCIES,
    },
    {
      provide: SaleItemManagerService,
      useFactory: (
        addition: SaleItemAdditionService,
        quantityUpdate: SaleItemQuantityUpdateService,
        removal: SaleItemRemovalService,
        clearing: SaleItemClearingService,
      ) =>
        new SaleItemManagerServiceImpl(
          addition,
          quantityUpdate,
          removal,
          clearing,
        ),
      inject: [
        SaleItemAdditionService,
        SaleItemQuantityUpdateService,
        SaleItemRemovalService,
        SaleItemClearingService,
      ],
    },
  ],
  exports: [SaleItemManagerService],
})
export class SaleItemManagerModule {}
