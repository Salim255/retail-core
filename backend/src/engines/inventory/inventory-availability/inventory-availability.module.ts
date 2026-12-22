import { Module } from '@nestjs/common';
import { InventoryStockStateModule } from '../inventory-stock-state/inventory-stock-state.module.js';
import { InventoryStockStateService } from '../inventory-stock-state/services/inventory-stock-state.interface.service.js';
import { AvailableQuantityCalculationServiceImpl } from './services/available-quantity-calculation/available-quantity-calculation.implementation.service.js';
import { AvailableQuantityCalculationService } from './services/available-quantity-calculation/available-quantity-calculation.interface.service.js';
import { InventoryAvailabilityServiceImpl } from './services/inventory-availability.implementation.service.js';
import { InventoryAvailabilityService } from './services/inventory-availability.interface.service.js';
import { RequestedQuantityValidationServiceImpl } from './services/requested-quantity-validation/requested-quantity-validation.implementation.service.js';
import { RequestedQuantityValidationService } from './services/requested-quantity-validation/requested-quantity-validation.interface.service.js';
import { StockAvailabilityCheckServiceImpl } from './services/stock-availability-check/stock-availability-check.implementation.service.js';
import { StockAvailabilityCheckService } from './services/stock-availability-check/stock-availability-check.interface.service.js';

/**
 * NestJS wiring only; the availability services themselves are
 * framework-independent, so dependencies are passed explicitly here.
 * Only the public contract is exported.
 */
@Module({
  imports: [InventoryStockStateModule],
  providers: [
    {
      provide: RequestedQuantityValidationService,
      useClass: RequestedQuantityValidationServiceImpl,
    },
    {
      provide: AvailableQuantityCalculationService,
      useFactory: (stockState: InventoryStockStateService) =>
        new AvailableQuantityCalculationServiceImpl(stockState),
      inject: [InventoryStockStateService],
    },
    {
      provide: StockAvailabilityCheckService,
      useFactory: (
        requestedQuantityValidation: RequestedQuantityValidationService,
        availableQuantityCalculation: AvailableQuantityCalculationService,
      ) =>
        new StockAvailabilityCheckServiceImpl(
          requestedQuantityValidation,
          availableQuantityCalculation,
        ),
      inject: [
        RequestedQuantityValidationService,
        AvailableQuantityCalculationService,
      ],
    },
    {
      provide: InventoryAvailabilityService,
      useFactory: (
        availableQuantityCalculation: AvailableQuantityCalculationService,
        stockAvailabilityCheck: StockAvailabilityCheckService,
      ) =>
        new InventoryAvailabilityServiceImpl(
          availableQuantityCalculation,
          stockAvailabilityCheck,
        ),
      inject: [
        AvailableQuantityCalculationService,
        StockAvailabilityCheckService,
      ],
    },
  ],
  exports: [InventoryAvailabilityService],
})
export class InventoryAvailabilityModule {}
