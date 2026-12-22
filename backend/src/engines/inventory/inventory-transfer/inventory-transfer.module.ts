import { Module } from '@nestjs/common';
import { InventoryAvailabilityModule } from '../inventory-availability/inventory-availability.module.js';
import { InventoryAvailabilityService } from '../inventory-availability/services/inventory-availability.interface.service.js';
import { InventoryStockStateModule } from '../inventory-stock-state/inventory-stock-state.module.js';
import { InventoryStockStateService } from '../inventory-stock-state/services/inventory-stock-state.interface.service.js';
import { StockStateTransitionService } from '../inventory-stock-state/services/stock-state-transition/stock-state-transition.interface.service.js';
import { InventoryTransferServiceImpl } from './services/inventory-transfer.implementation.service.js';
import { InventoryTransferService } from './services/inventory-transfer.interface.service.js';
import { StockTransferServiceImpl } from './services/stock-transfer/stock-transfer.implementation.service.js';
import { StockTransferService } from './services/stock-transfer/stock-transfer.interface.service.js';
import { TransferValidationServiceImpl } from './services/transfer-validation/transfer-validation.implementation.service.js';
import { TransferValidationService } from './services/transfer-validation/transfer-validation.interface.service.js';

/**
 * NestJS wiring only; the transfer services themselves are
 * framework-independent, so dependencies are passed explicitly here.
 * Only the public contract is exported.
 */
@Module({
  imports: [InventoryStockStateModule, InventoryAvailabilityModule],
  providers: [
    {
      provide: TransferValidationService,
      useClass: TransferValidationServiceImpl,
    },
    {
      provide: StockTransferService,
      useFactory: (
        validation: TransferValidationService,
        stockState: InventoryStockStateService,
        availability: InventoryAvailabilityService,
        transition: StockStateTransitionService,
      ) =>
        new StockTransferServiceImpl(
          validation,
          stockState,
          availability,
          transition,
        ),
      inject: [
        TransferValidationService,
        InventoryStockStateService,
        InventoryAvailabilityService,
        StockStateTransitionService,
      ],
    },
    {
      provide: InventoryTransferService,
      useFactory: (stockTransfer: StockTransferService) =>
        new InventoryTransferServiceImpl(stockTransfer),
      inject: [StockTransferService],
    },
  ],
  exports: [InventoryTransferService],
})
export class InventoryTransferModule {}
