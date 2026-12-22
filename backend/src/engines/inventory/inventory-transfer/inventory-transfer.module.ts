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
import { TransferInvariantsServiceImpl } from './services/transfer-invariants/transfer-invariants.implementation.service.js';
import { TransferInvariantsService } from './services/transfer-invariants/transfer-invariants.interface.service.js';

/**
 * NestJS wiring only; the transfer services themselves are
 * framework-independent, so dependencies are passed explicitly here.
 * Only the public contract is exported.
 */
@Module({
  imports: [InventoryStockStateModule, InventoryAvailabilityModule],
  providers: [
    {
      provide: TransferInvariantsService,
      useClass: TransferInvariantsServiceImpl,
    },
    {
      provide: StockTransferService,
      useFactory: (
        invariants: TransferInvariantsService,
        stockState: InventoryStockStateService,
        availability: InventoryAvailabilityService,
        transition: StockStateTransitionService,
      ) =>
        new StockTransferServiceImpl(
          invariants,
          stockState,
          availability,
          transition,
        ),
      inject: [
        TransferInvariantsService,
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
