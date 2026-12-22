import { Module } from '@nestjs/common';
import { InventoryStockStateServiceImpl } from './services/inventory-stock-state.implementation.service.js';
import { InventoryStockStateService } from './services/inventory-stock-state.interface.service.js';
import { StockStateCreationServiceImpl } from './services/stock-state-creation/stock-state-creation.implementation.service.js';
import { StockStateCreationService } from './services/stock-state-creation/stock-state-creation.interface.service.js';
import { StockStateDerivedPropertiesServiceImpl } from './services/stock-state-derived-properties/stock-state-derived-properties.implementation.service.js';
import { StockStateDerivedPropertiesService } from './services/stock-state-derived-properties/stock-state-derived-properties.interface.service.js';
import { StockStateTransitionServiceImpl } from './services/stock-state-transition/stock-state-transition.implementation.service.js';
import { StockStateTransitionService } from './services/stock-state-transition/stock-state-transition.interface.service.js';
import { StockStateValidationServiceImpl } from './services/stock-state-validation/stock-state-validation.implementation.service.js';
import { StockStateValidationService } from './services/stock-state-validation/stock-state-validation.interface.service.js';

/**
 * NestJS wiring only; the stock state services themselves are
 * framework-independent, so dependencies are passed explicitly here.
 * Exports the public contract, plus the transition service for other
 * inventory engine components (e.g. the stock manager). Code outside the
 * inventory engine should change stock through the stock manager, never
 * through transitions directly.
 */
@Module({
  providers: [
    {
      provide: StockStateValidationService,
      useClass: StockStateValidationServiceImpl,
    },
    {
      provide: StockStateCreationService,
      useFactory: (validation: StockStateValidationService) =>
        new StockStateCreationServiceImpl(validation),
      inject: [StockStateValidationService],
    },
    {
      provide: StockStateDerivedPropertiesService,
      useFactory: (validation: StockStateValidationService) =>
        new StockStateDerivedPropertiesServiceImpl(validation),
      inject: [StockStateValidationService],
    },
    {
      provide: StockStateTransitionService,
      useFactory: (
        validation: StockStateValidationService,
        creation: StockStateCreationService,
      ) => new StockStateTransitionServiceImpl(validation, creation),
      inject: [StockStateValidationService, StockStateCreationService],
    },
    {
      provide: InventoryStockStateService,
      useFactory: (
        validation: StockStateValidationService,
        creation: StockStateCreationService,
        derivedProperties: StockStateDerivedPropertiesService,
      ) =>
        new InventoryStockStateServiceImpl(
          validation,
          creation,
          derivedProperties,
        ),
      inject: [
        StockStateValidationService,
        StockStateCreationService,
        StockStateDerivedPropertiesService,
      ],
    },
  ],
  exports: [InventoryStockStateService, StockStateTransitionService],
})
export class InventoryStockStateModule {}
