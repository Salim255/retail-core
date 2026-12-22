import { Module } from '@nestjs/common';
import { SaleStateModule } from '../sale-state/sale-state.module.js';
import { SaleStateTransitionService } from '../sale-state/services/sale-state-transition/sale-state-transition.interface.service.js';
import { SaleStateService } from '../sale-state/services/sale-state.interface.service.js';
import { SaleLifecycleInvariantsServiceImpl } from './services/sale-lifecycle-invariants/sale-lifecycle-invariants.implementation.service.js';
import { SaleLifecycleInvariantsService } from './services/sale-lifecycle-invariants/sale-lifecycle-invariants.interface.service.js';
import { SaleLifecycleTransitionServiceImpl } from './services/sale-lifecycle-transition/sale-lifecycle-transition.implementation.service.js';
import { SaleLifecycleTransitionService } from './services/sale-lifecycle-transition/sale-lifecycle-transition.interface.service.js';
import { SaleLifecyclePendingPaymentServiceImpl } from './services/sale-lifecycle-pending-payment/sale-lifecycle-pending-payment.implementation.service.js';
import { SaleLifecyclePendingPaymentService } from './services/sale-lifecycle-pending-payment/sale-lifecycle-pending-payment.interface.service.js';
import { SaleLifecycleReopeningServiceImpl } from './services/sale-lifecycle-reopening/sale-lifecycle-reopening.implementation.service.js';
import { SaleLifecycleReopeningService } from './services/sale-lifecycle-reopening/sale-lifecycle-reopening.interface.service.js';
import { SaleLifecycleCompletionServiceImpl } from './services/sale-lifecycle-completion/sale-lifecycle-completion.implementation.service.js';
import { SaleLifecycleCompletionService } from './services/sale-lifecycle-completion/sale-lifecycle-completion.interface.service.js';
import { SaleLifecycleCancellationServiceImpl } from './services/sale-lifecycle-cancellation/sale-lifecycle-cancellation.implementation.service.js';
import { SaleLifecycleCancellationService } from './services/sale-lifecycle-cancellation/sale-lifecycle-cancellation.interface.service.js';
import { SaleLifecycleEligibilityServiceImpl } from './services/sale-lifecycle-eligibility/sale-lifecycle-eligibility.implementation.service.js';
import { SaleLifecycleEligibilityService } from './services/sale-lifecycle-eligibility/sale-lifecycle-eligibility.interface.service.js';
import { SaleLifecycleManagerServiceImpl } from './services/sale-lifecycle-manager.implementation.service.js';
import { SaleLifecycleManagerService } from './services/sale-lifecycle-manager.interface.service.js';

/**
 * NestJS wiring only; the lifecycle services themselves are
 * framework-independent, so dependencies are passed explicitly here.
 * Only the public contract is exported.
 */
@Module({
  imports: [SaleStateModule],
  providers: [
    {
      provide: SaleLifecycleInvariantsService,
      useFactory: (saleState: SaleStateService) =>
        new SaleLifecycleInvariantsServiceImpl(saleState),
      inject: [SaleStateService],
    },
    {
      provide: SaleLifecycleTransitionService,
      useFactory: (
        invariants: SaleLifecycleInvariantsService,
        saleStateTransition: SaleStateTransitionService,
      ) =>
        new SaleLifecycleTransitionServiceImpl(invariants, saleStateTransition),
      inject: [SaleLifecycleInvariantsService, SaleStateTransitionService],
    },
    {
      provide: SaleLifecyclePendingPaymentService,
      useFactory: (
        invariants: SaleLifecycleInvariantsService,
        lifecycleTransition: SaleLifecycleTransitionService,
      ) =>
        new SaleLifecyclePendingPaymentServiceImpl(
          invariants,
          lifecycleTransition,
        ),
      inject: [SaleLifecycleInvariantsService, SaleLifecycleTransitionService],
    },
    {
      provide: SaleLifecycleReopeningService,
      useFactory: (lifecycleTransition: SaleLifecycleTransitionService) =>
        new SaleLifecycleReopeningServiceImpl(lifecycleTransition),
      inject: [SaleLifecycleTransitionService],
    },
    {
      provide: SaleLifecycleCompletionService,
      useFactory: (lifecycleTransition: SaleLifecycleTransitionService) =>
        new SaleLifecycleCompletionServiceImpl(lifecycleTransition),
      inject: [SaleLifecycleTransitionService],
    },
    {
      provide: SaleLifecycleCancellationService,
      useFactory: (lifecycleTransition: SaleLifecycleTransitionService) =>
        new SaleLifecycleCancellationServiceImpl(lifecycleTransition),
      inject: [SaleLifecycleTransitionService],
    },
    {
      provide: SaleLifecycleEligibilityService,
      useFactory: (invariants: SaleLifecycleInvariantsService) =>
        new SaleLifecycleEligibilityServiceImpl(invariants),
      inject: [SaleLifecycleInvariantsService],
    },
    {
      provide: SaleLifecycleManagerService,
      useFactory: (
        pendingPayment: SaleLifecyclePendingPaymentService,
        reopening: SaleLifecycleReopeningService,
        completion: SaleLifecycleCompletionService,
        cancellation: SaleLifecycleCancellationService,
        eligibility: SaleLifecycleEligibilityService,
      ) =>
        new SaleLifecycleManagerServiceImpl(
          pendingPayment,
          reopening,
          completion,
          cancellation,
          eligibility,
        ),
      inject: [
        SaleLifecyclePendingPaymentService,
        SaleLifecycleReopeningService,
        SaleLifecycleCompletionService,
        SaleLifecycleCancellationService,
        SaleLifecycleEligibilityService,
      ],
    },
  ],
  exports: [SaleLifecycleManagerService],
})
export class SaleLifecycleManagerModule {}
