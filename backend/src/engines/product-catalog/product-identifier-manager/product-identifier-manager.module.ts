import { Module } from '@nestjs/common';
import { ProductStateModule } from '../product-state/product-state.module.js';
import { ProductStateTransitionService } from '../product-state/services/product-state-transition/product-state-transition.interface.service.js';
import { ProductStateService } from '../product-state/services/product-state.interface.service.js';
import { ProductIdentifierBarcodeAssignmentServiceImpl } from './services/product-identifier-barcode-assignment/product-identifier-barcode-assignment.implementation.service.js';
import { ProductIdentifierBarcodeAssignmentService } from './services/product-identifier-barcode-assignment/product-identifier-barcode-assignment.interface.service.js';
import { ProductIdentifierBarcodeRemovalServiceImpl } from './services/product-identifier-barcode-removal/product-identifier-barcode-removal.implementation.service.js';
import { ProductIdentifierBarcodeRemovalService } from './services/product-identifier-barcode-removal/product-identifier-barcode-removal.interface.service.js';
import { ProductIdentifierInvariantsServiceImpl } from './services/product-identifier-invariants/product-identifier-invariants.implementation.service.js';
import { ProductIdentifierInvariantsService } from './services/product-identifier-invariants/product-identifier-invariants.interface.service.js';
import { ProductIdentifierLookupServiceImpl } from './services/product-identifier-lookup/product-identifier-lookup.implementation.service.js';
import { ProductIdentifierLookupService } from './services/product-identifier-lookup/product-identifier-lookup.interface.service.js';
import { ProductIdentifierManagerServiceImpl } from './services/product-identifier-manager.implementation.service.js';
import { ProductIdentifierManagerService } from './services/product-identifier-manager.interface.service.js';
import { ProductIdentifierRegistrationServiceImpl } from './services/product-identifier-registration/product-identifier-registration.implementation.service.js';
import { ProductIdentifierRegistrationService } from './services/product-identifier-registration/product-identifier-registration.interface.service.js';
import { ProductIdentifierSkuChangeServiceImpl } from './services/product-identifier-sku-change/product-identifier-sku-change.implementation.service.js';
import { ProductIdentifierSkuChangeService } from './services/product-identifier-sku-change/product-identifier-sku-change.interface.service.js';

/**
 * NestJS wiring only; the identifier services themselves are
 * framework-independent, so dependencies are passed explicitly here.
 * Only the public contract is exported.
 */
@Module({
  imports: [ProductStateModule],
  providers: [
    {
      provide: ProductIdentifierInvariantsService,
      useFactory: (productState: ProductStateService) =>
        new ProductIdentifierInvariantsServiceImpl(productState),
      inject: [ProductStateService],
    },
    {
      provide: ProductIdentifierRegistrationService,
      useFactory: (
        invariants: ProductIdentifierInvariantsService,
        productState: ProductStateService,
      ) =>
        new ProductIdentifierRegistrationServiceImpl(invariants, productState),
      inject: [ProductIdentifierInvariantsService, ProductStateService],
    },
    {
      provide: ProductIdentifierSkuChangeService,
      useFactory: (
        invariants: ProductIdentifierInvariantsService,
        transition: ProductStateTransitionService,
      ) => new ProductIdentifierSkuChangeServiceImpl(invariants, transition),
      inject: [
        ProductIdentifierInvariantsService,
        ProductStateTransitionService,
      ],
    },
    {
      provide: ProductIdentifierBarcodeAssignmentService,
      useFactory: (
        invariants: ProductIdentifierInvariantsService,
        transition: ProductStateTransitionService,
      ) =>
        new ProductIdentifierBarcodeAssignmentServiceImpl(
          invariants,
          transition,
        ),
      inject: [
        ProductIdentifierInvariantsService,
        ProductStateTransitionService,
      ],
    },
    {
      provide: ProductIdentifierBarcodeRemovalService,
      useFactory: (
        invariants: ProductIdentifierInvariantsService,
        productState: ProductStateService,
        transition: ProductStateTransitionService,
      ) =>
        new ProductIdentifierBarcodeRemovalServiceImpl(
          invariants,
          productState,
          transition,
        ),
      inject: [
        ProductIdentifierInvariantsService,
        ProductStateService,
        ProductStateTransitionService,
      ],
    },
    {
      provide: ProductIdentifierLookupService,
      useFactory: (invariants: ProductIdentifierInvariantsService) =>
        new ProductIdentifierLookupServiceImpl(invariants),
      inject: [ProductIdentifierInvariantsService],
    },
    {
      provide: ProductIdentifierManagerService,
      useFactory: (
        registration: ProductIdentifierRegistrationService,
        skuChange: ProductIdentifierSkuChangeService,
        barcodeAssignment: ProductIdentifierBarcodeAssignmentService,
        barcodeRemoval: ProductIdentifierBarcodeRemovalService,
        lookup: ProductIdentifierLookupService,
      ) =>
        new ProductIdentifierManagerServiceImpl(
          registration,
          skuChange,
          barcodeAssignment,
          barcodeRemoval,
          lookup,
        ),
      inject: [
        ProductIdentifierRegistrationService,
        ProductIdentifierSkuChangeService,
        ProductIdentifierBarcodeAssignmentService,
        ProductIdentifierBarcodeRemovalService,
        ProductIdentifierLookupService,
      ],
    },
  ],
  exports: [ProductIdentifierManagerService],
})
export class ProductIdentifierManagerModule {}
