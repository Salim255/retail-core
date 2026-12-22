import { Module } from '@nestjs/common';
import { ProductStateModule } from '../product-state/product-state.module.js';
import { ProductStateTransitionService } from '../product-state/services/product-state-transition/product-state-transition.interface.service.js';
import { ProductStateService } from '../product-state/services/product-state.interface.service.js';
import { ProductLifecycleActionsServiceImpl } from './services/product-lifecycle-actions/product-lifecycle-actions.implementation.service.js';
import { ProductLifecycleActionsService } from './services/product-lifecycle-actions/product-lifecycle-actions.interface.service.js';
import { ProductLifecycleInvariantsServiceImpl } from './services/product-lifecycle-invariants/product-lifecycle-invariants.implementation.service.js';
import { ProductLifecycleInvariantsService } from './services/product-lifecycle-invariants/product-lifecycle-invariants.interface.service.js';
import { ProductLifecycleTransitionServiceImpl } from './services/product-lifecycle-transition/product-lifecycle-transition.implementation.service.js';
import { ProductLifecycleTransitionService } from './services/product-lifecycle-transition/product-lifecycle-transition.interface.service.js';
import { ProductLifecycleActivationServiceImpl } from './services/product-lifecycle-activation/product-lifecycle-activation.implementation.service.js';
import { ProductLifecycleActivationService } from './services/product-lifecycle-activation/product-lifecycle-activation.interface.service.js';
import { ProductLifecycleDeactivationServiceImpl } from './services/product-lifecycle-deactivation/product-lifecycle-deactivation.implementation.service.js';
import { ProductLifecycleDeactivationService } from './services/product-lifecycle-deactivation/product-lifecycle-deactivation.interface.service.js';
import { ProductLifecycleManagerServiceImpl } from './services/product-lifecycle-manager.implementation.service.js';
import { ProductLifecycleManagerService } from './services/product-lifecycle-manager.interface.service.js';
import { ProductLifecycleReactivationServiceImpl } from './services/product-lifecycle-reactivation/product-lifecycle-reactivation.implementation.service.js';
import { ProductLifecycleReactivationService } from './services/product-lifecycle-reactivation/product-lifecycle-reactivation.interface.service.js';
import { ProductLifecycleArchivalServiceImpl } from './services/product-lifecycle-archival/product-lifecycle-archival.implementation.service.js';
import { ProductLifecycleArchivalService } from './services/product-lifecycle-archival/product-lifecycle-archival.interface.service.js';

/**
 * NestJS wiring only; the lifecycle services themselves are
 * framework-independent, so dependencies are passed explicitly here.
 * Only the public contract is exported.
 */
@Module({
  imports: [ProductStateModule],
  providers: [
    {
      provide: ProductLifecycleInvariantsService,
      useFactory: (productState: ProductStateService) =>
        new ProductLifecycleInvariantsServiceImpl(productState),
      inject: [ProductStateService],
    },
    {
      provide: ProductLifecycleTransitionService,
      useFactory: (
        invariants: ProductLifecycleInvariantsService,
        transition: ProductStateTransitionService,
      ) => new ProductLifecycleTransitionServiceImpl(invariants, transition),
      inject: [
        ProductLifecycleInvariantsService,
        ProductStateTransitionService,
      ],
    },
    {
      provide: ProductLifecycleActivationService,
      useFactory: (
        invariants: ProductLifecycleInvariantsService,
        lifecycleTransition: ProductLifecycleTransitionService,
      ) =>
        new ProductLifecycleActivationServiceImpl(
          invariants,
          lifecycleTransition,
        ),
      inject: [
        ProductLifecycleInvariantsService,
        ProductLifecycleTransitionService,
      ],
    },
    {
      provide: ProductLifecycleDeactivationService,
      useFactory: (lifecycleTransition: ProductLifecycleTransitionService) =>
        new ProductLifecycleDeactivationServiceImpl(lifecycleTransition),
      inject: [ProductLifecycleTransitionService],
    },
    {
      provide: ProductLifecycleReactivationService,
      useFactory: (
        invariants: ProductLifecycleInvariantsService,
        lifecycleTransition: ProductLifecycleTransitionService,
      ) =>
        new ProductLifecycleReactivationServiceImpl(
          invariants,
          lifecycleTransition,
        ),
      inject: [
        ProductLifecycleInvariantsService,
        ProductLifecycleTransitionService,
      ],
    },
    {
      provide: ProductLifecycleArchivalService,
      useFactory: (lifecycleTransition: ProductLifecycleTransitionService) =>
        new ProductLifecycleArchivalServiceImpl(lifecycleTransition),
      inject: [ProductLifecycleTransitionService],
    },
    {
      provide: ProductLifecycleActionsService,
      useFactory: (productState: ProductStateService) =>
        new ProductLifecycleActionsServiceImpl(productState),
      inject: [ProductStateService],
    },
    {
      provide: ProductLifecycleManagerService,
      useFactory: (
        activation: ProductLifecycleActivationService,
        deactivation: ProductLifecycleDeactivationService,
        reactivation: ProductLifecycleReactivationService,
        archival: ProductLifecycleArchivalService,
        lifecycleActions: ProductLifecycleActionsService,
      ) =>
        new ProductLifecycleManagerServiceImpl(
          activation,
          deactivation,
          reactivation,
          archival,
          lifecycleActions,
        ),
      inject: [
        ProductLifecycleActivationService,
        ProductLifecycleDeactivationService,
        ProductLifecycleReactivationService,
        ProductLifecycleArchivalService,
        ProductLifecycleActionsService,
      ],
    },
  ],
  exports: [ProductLifecycleManagerService],
})
export class ProductLifecycleManagerModule {}
