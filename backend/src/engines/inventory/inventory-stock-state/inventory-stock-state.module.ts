import { Module } from '@nestjs/common';
import { InventoryStockStateServiceImpl } from './services/inventory-stock-state.implementation.service.js';
import { InventoryStockStateService } from './services/inventory-stock-state.interface.service.js';
import { StockStateCreationServiceImpl } from './services/stock-state-creation/stock-state-creation.implementation.service.js';
import { StockStateCreationService } from './services/stock-state-creation/stock-state-creation.interface.service.js';
import { StockStateDerivedPropertiesServiceImpl } from './services/stock-state-derived-properties/stock-state-derived-properties.implementation.service.js';
import { StockStateDerivedPropertiesService } from './services/stock-state-derived-properties/stock-state-derived-properties.interface.service.js';
import { StockStateTransitionServiceImpl } from './services/stock-state-transition/stock-state-transition.implementation.service.js';
import { StockStateTransitionService } from './services/stock-state-transition/stock-state-transition.interface.service.js';
import { StockStateInvariantsServiceImpl } from './services/stock-state-invariants/stock-state-invariants.implementation.service.js';
import { StockStateInvariantsService } from './services/stock-state-invariants/stock-state-invariants.interface.service.js';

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
      provide: StockStateInvariantsService,
      useClass: StockStateInvariantsServiceImpl,
    },
    {
      provide: StockStateCreationService,
      useFactory: (invariants: StockStateInvariantsService) =>
        new StockStateCreationServiceImpl(invariants),
      inject: [StockStateInvariantsService],
    },
    {
      provide: StockStateDerivedPropertiesService,
      useFactory: (invariants: StockStateInvariantsService) =>
        new StockStateDerivedPropertiesServiceImpl(invariants),
      inject: [StockStateInvariantsService],
    },
    {
      provide: StockStateTransitionService,
      useFactory: (
        invariants: StockStateInvariantsService,
        creation: StockStateCreationService,
      ) => new StockStateTransitionServiceImpl(invariants, creation),
      inject: [StockStateInvariantsService, StockStateCreationService],
    },
    {
      provide: InventoryStockStateService,
      useFactory: (
        invariants: StockStateInvariantsService,
        creation: StockStateCreationService,
        derivedProperties: StockStateDerivedPropertiesService,
      ) =>
        new InventoryStockStateServiceImpl(
          invariants,
          creation,
          derivedProperties,
        ),
      inject: [
        StockStateInvariantsService,
        StockStateCreationService,
        StockStateDerivedPropertiesService,
      ],
    },
  ],
  exports: [InventoryStockStateService, StockStateTransitionService],
})
export class InventoryStockStateModule {}
