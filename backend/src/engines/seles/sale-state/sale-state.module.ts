import { Module } from '@nestjs/common';
import { SaleStateCreationServiceImpl } from './services/sale-state-creation/sale-state-creation.implementation.service.js';
import { SaleStateCreationService } from './services/sale-state-creation/sale-state-creation.interface.service.js';
import { SaleStateIdentityServiceImpl } from './services/sale-state-identity/sale-state-identity.implementation.service.js';
import { SaleStateIdentityService } from './services/sale-state-identity/sale-state-identity.interface.service.js';
import { SaleStateInvariantsServiceImpl } from './services/sale-state-invariants/sale-state-invariants.implementation.service.js';
import { SaleStateInvariantsService } from './services/sale-state-invariants/sale-state-invariants.interface.service.js';
import { SaleStateTotalsServiceImpl } from './services/sale-state-totals/sale-state-totals.implementation.service.js';
import { SaleStateTotalsService } from './services/sale-state-totals/sale-state-totals.interface.service.js';
import { SaleStateTransitionServiceImpl } from './services/sale-state-transition/sale-state-transition.implementation.service.js';
import { SaleStateTransitionService } from './services/sale-state-transition/sale-state-transition.interface.service.js';
import { SaleStateServiceImpl } from './services/sale-state.implementation.service.js';
import { SaleStateService } from './services/sale-state.interface.service.js';

/**
 * NestJS wiring only; the sale state services themselves are
 * framework-independent, so dependencies are passed explicitly here.
 * Exports the public contract, plus the transition for the other
 * components of the sales engine.
 */
@Module({
  providers: [
    {
      provide: SaleStateInvariantsService,
      useClass: SaleStateInvariantsServiceImpl,
    },
    {
      provide: SaleStateCreationService,
      useFactory: (invariants: SaleStateInvariantsService) =>
        new SaleStateCreationServiceImpl(invariants),
      inject: [SaleStateInvariantsService],
    },
    {
      provide: SaleStateIdentityService,
      useFactory: (invariants: SaleStateInvariantsService) =>
        new SaleStateIdentityServiceImpl(invariants),
      inject: [SaleStateInvariantsService],
    },
    {
      provide: SaleStateTotalsService,
      useFactory: (invariants: SaleStateInvariantsService) =>
        new SaleStateTotalsServiceImpl(invariants),
      inject: [SaleStateInvariantsService],
    },
    {
      provide: SaleStateTransitionService,
      useFactory: (invariants: SaleStateInvariantsService) =>
        new SaleStateTransitionServiceImpl(invariants),
      inject: [SaleStateInvariantsService],
    },
    {
      provide: SaleStateService,
      useFactory: (
        invariants: SaleStateInvariantsService,
        creation: SaleStateCreationService,
        identity: SaleStateIdentityService,
        totals: SaleStateTotalsService,
      ) => new SaleStateServiceImpl(invariants, creation, identity, totals),
      inject: [
        SaleStateInvariantsService,
        SaleStateCreationService,
        SaleStateIdentityService,
        SaleStateTotalsService,
      ],
    },
  ],
  exports: [SaleStateService, SaleStateTransitionService],
})
export class SaleStateModule {}
