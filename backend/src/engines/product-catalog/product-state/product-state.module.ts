import { Module } from '@nestjs/common';
import { ProductStateCapabilitiesServiceImpl } from './services/product-state-capabilities/product-state-capabilities.implementation.service.js';
import { ProductStateCapabilitiesService } from './services/product-state-capabilities/product-state-capabilities.interface.service.js';
import { ProductStateCreationServiceImpl } from './services/product-state-creation/product-state-creation.implementation.service.js';
import { ProductStateCreationService } from './services/product-state-creation/product-state-creation.interface.service.js';
import { ProductStateIdentityServiceImpl } from './services/product-state-identity/product-state-identity.implementation.service.js';
import { ProductStateIdentityService } from './services/product-state-identity/product-state-identity.interface.service.js';
import { ProductStateInvariantsServiceImpl } from './services/product-state-invariants/product-state-invariants.implementation.service.js';
import { ProductStateInvariantsService } from './services/product-state-invariants/product-state-invariants.interface.service.js';
import { ProductStateTransitionServiceImpl } from './services/product-state-transition/product-state-transition.implementation.service.js';
import { ProductStateTransitionService } from './services/product-state-transition/product-state-transition.interface.service.js';
import { ProductStateServiceImpl } from './services/product-state.implementation.service.js';
import { ProductStateService } from './services/product-state.interface.service.js';

/**
 * NestJS wiring only; the product state services themselves are
 * framework-independent, so dependencies are passed explicitly here.
 * Exports the public contract, plus the transition service for other
 * product catalog components. Code outside the Product Catalog Engine
 * should never call transitions directly.
 */
@Module({
  providers: [
    {
      provide: ProductStateInvariantsService,
      useClass: ProductStateInvariantsServiceImpl,
    },
    {
      provide: ProductStateCreationService,
      useFactory: (invariants: ProductStateInvariantsService) =>
        new ProductStateCreationServiceImpl(invariants),
      inject: [ProductStateInvariantsService],
    },
    {
      provide: ProductStateIdentityService,
      useFactory: (invariants: ProductStateInvariantsService) =>
        new ProductStateIdentityServiceImpl(invariants),
      inject: [ProductStateInvariantsService],
    },
    {
      provide: ProductStateCapabilitiesService,
      useFactory: (invariants: ProductStateInvariantsService) =>
        new ProductStateCapabilitiesServiceImpl(invariants),
      inject: [ProductStateInvariantsService],
    },
    {
      provide: ProductStateTransitionService,
      useFactory: (invariants: ProductStateInvariantsService) =>
        new ProductStateTransitionServiceImpl(invariants),
      inject: [ProductStateInvariantsService],
    },
    {
      provide: ProductStateService,
      useFactory: (
        invariants: ProductStateInvariantsService,
        creation: ProductStateCreationService,
        identity: ProductStateIdentityService,
        capabilities: ProductStateCapabilitiesService,
      ) =>
        new ProductStateServiceImpl(
          invariants,
          creation,
          identity,
          capabilities,
        ),
      inject: [
        ProductStateInvariantsService,
        ProductStateCreationService,
        ProductStateIdentityService,
        ProductStateCapabilitiesService,
      ],
    },
  ],
  exports: [ProductStateService, ProductStateTransitionService],
})
export class ProductStateModule {}
