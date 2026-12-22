import { Module } from '@nestjs/common';
import { ProductStateModule } from '../product-state/product-state.module.js';
import { ProductStateTransitionService } from '../product-state/services/product-state-transition/product-state-transition.interface.service.js';
import { ProductStateService } from '../product-state/services/product-state.interface.service.js';
import { ProductCategoryAssignmentServiceImpl } from './services/product-category-assignment/product-category-assignment.implementation.service.js';
import { ProductCategoryAssignmentService } from './services/product-category-assignment/product-category-assignment.interface.service.js';
import { ProductChangeInvariantsServiceImpl } from './services/product-change-invariants/product-change-invariants.implementation.service.js';
import { ProductChangeInvariantsService } from './services/product-change-invariants/product-change-invariants.interface.service.js';
import { ProductCreationServiceImpl } from './services/product-creation/product-creation.implementation.service.js';
import { ProductCreationService } from './services/product-creation/product-creation.interface.service.js';
import { ProductDetailsUpdateServiceImpl } from './services/product-details-update/product-details-update.implementation.service.js';
import { ProductDetailsUpdateService } from './services/product-details-update/product-details-update.interface.service.js';
import { ProductIdentifiersUpdateServiceImpl } from './services/product-identifiers-update/product-identifiers-update.implementation.service.js';
import { ProductIdentifiersUpdateService } from './services/product-identifiers-update/product-identifiers-update.interface.service.js';
import { ProductManagerServiceImpl } from './services/product-manager.implementation.service.js';
import { ProductManagerService } from './services/product-manager.interface.service.js';

/** Dependencies shared by the update sub-services. */
const PRODUCT_UPDATE_DEPENDENCIES = [
  ProductChangeInvariantsService,
  ProductStateTransitionService,
];

/**
 * NestJS wiring only; the product manager services themselves are
 * framework-independent, so dependencies are passed explicitly here.
 * Only the public contract is exported.
 */
@Module({
  imports: [ProductStateModule],
  providers: [
    {
      provide: ProductChangeInvariantsService,
      useFactory: (productState: ProductStateService) =>
        new ProductChangeInvariantsServiceImpl(productState),
      inject: [ProductStateService],
    },
    {
      provide: ProductCreationService,
      useFactory: (productState: ProductStateService) =>
        new ProductCreationServiceImpl(productState),
      inject: [ProductStateService],
    },
    {
      provide: ProductDetailsUpdateService,
      useFactory: (
        changeInvariants: ProductChangeInvariantsService,
        transition: ProductStateTransitionService,
      ) => new ProductDetailsUpdateServiceImpl(changeInvariants, transition),
      inject: PRODUCT_UPDATE_DEPENDENCIES,
    },
    {
      provide: ProductCategoryAssignmentService,
      useFactory: (
        changeInvariants: ProductChangeInvariantsService,
        transition: ProductStateTransitionService,
      ) =>
        new ProductCategoryAssignmentServiceImpl(changeInvariants, transition),
      inject: PRODUCT_UPDATE_DEPENDENCIES,
    },
    {
      provide: ProductIdentifiersUpdateService,
      useFactory: (
        changeInvariants: ProductChangeInvariantsService,
        transition: ProductStateTransitionService,
      ) =>
        new ProductIdentifiersUpdateServiceImpl(changeInvariants, transition),
      inject: PRODUCT_UPDATE_DEPENDENCIES,
    },
    {
      provide: ProductManagerService,
      useFactory: (
        creation: ProductCreationService,
        detailsUpdate: ProductDetailsUpdateService,
        categoryAssignment: ProductCategoryAssignmentService,
        identifiersUpdate: ProductIdentifiersUpdateService,
      ) =>
        new ProductManagerServiceImpl(
          creation,
          detailsUpdate,
          categoryAssignment,
          identifiersUpdate,
        ),
      inject: [
        ProductCreationService,
        ProductDetailsUpdateService,
        ProductCategoryAssignmentService,
        ProductIdentifiersUpdateService,
      ],
    },
  ],
  exports: [ProductManagerService],
})
export class ProductManagerModule {}
