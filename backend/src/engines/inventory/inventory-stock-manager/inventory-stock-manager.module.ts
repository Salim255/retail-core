import { Module } from '@nestjs/common';
import { InventoryStockStateModule } from '../inventory-stock-state/inventory-stock-state.module.js';
import { InventoryStockStateService } from '../inventory-stock-state/services/inventory-stock-state.interface.service.js';
import { StockStateTransitionService } from '../inventory-stock-state/services/stock-state-transition/stock-state-transition.interface.service.js';
import { InventoryStockManagerServiceImpl } from './services/inventory-stock-manager.implementation.service.js';
import { InventoryStockManagerService } from './services/inventory-stock-manager.interface.service.js';
import { StockAdjustmentServiceImpl } from './services/stock-adjustment/stock-adjustment.implementation.service.js';
import { StockAdjustmentService } from './services/stock-adjustment/stock-adjustment.interface.service.js';
import { StockChangeValidationServiceImpl } from './services/stock-change-validation/stock-change-validation.implementation.service.js';
import { StockChangeValidationService } from './services/stock-change-validation/stock-change-validation.interface.service.js';
import { StockReceivingServiceImpl } from './services/stock-receiving/stock-receiving.implementation.service.js';
import { StockReceivingService } from './services/stock-receiving/stock-receiving.interface.service.js';
import { StockRemovalServiceImpl } from './services/stock-removal/stock-removal.implementation.service.js';
import { StockRemovalService } from './services/stock-removal/stock-removal.interface.service.js';

/** Dependencies shared by every stock change sub-service. */
const STOCK_CHANGE_DEPENDENCIES = [
  StockChangeValidationService,
  InventoryStockStateService,
  StockStateTransitionService,
];

/**
 * NestJS wiring only; the stock manager services themselves are
 * framework-independent, so dependencies are passed explicitly here.
 * Only the public contract is exported.
 */
@Module({
  imports: [InventoryStockStateModule],
  providers: [
    {
      provide: StockChangeValidationService,
      useClass: StockChangeValidationServiceImpl,
    },
    {
      provide: StockReceivingService,
      useFactory: (
        changeValidation: StockChangeValidationService,
        stockState: InventoryStockStateService,
        transition: StockStateTransitionService,
      ) =>
        new StockReceivingServiceImpl(changeValidation, stockState, transition),
      inject: STOCK_CHANGE_DEPENDENCIES,
    },
    {
      provide: StockRemovalService,
      useFactory: (
        changeValidation: StockChangeValidationService,
        stockState: InventoryStockStateService,
        transition: StockStateTransitionService,
      ) =>
        new StockRemovalServiceImpl(changeValidation, stockState, transition),
      inject: STOCK_CHANGE_DEPENDENCIES,
    },
    {
      provide: StockAdjustmentService,
      useFactory: (
        changeValidation: StockChangeValidationService,
        stockState: InventoryStockStateService,
        transition: StockStateTransitionService,
      ) =>
        new StockAdjustmentServiceImpl(
          changeValidation,
          stockState,
          transition,
        ),
      inject: STOCK_CHANGE_DEPENDENCIES,
    },
    {
      provide: InventoryStockManagerService,
      useFactory: (
        receiving: StockReceivingService,
        removal: StockRemovalService,
        adjustment: StockAdjustmentService,
      ) => new InventoryStockManagerServiceImpl(receiving, removal, adjustment),
      inject: [
        StockReceivingService,
        StockRemovalService,
        StockAdjustmentService,
      ],
    },
  ],
  exports: [InventoryStockManagerService],
})
export class InventoryStockManagerModule {}
