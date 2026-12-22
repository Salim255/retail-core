import { Module } from '@nestjs/common';
import { SaleStateModule } from '../sale-state/sale-state.module.js';
import { SaleStateTransitionService } from '../sale-state/services/sale-state-transition/sale-state-transition.interface.service.js';
import { SaleStateService } from '../sale-state/services/sale-state.interface.service.js';
import { SaleChangeInvariantsServiceImpl } from './services/sale-change-invariants/sale-change-invariants.implementation.service.js';
import { SaleChangeInvariantsService } from './services/sale-change-invariants/sale-change-invariants.interface.service.js';
import { SaleCreationServiceImpl } from './services/sale-creation/sale-creation.implementation.service.js';
import { SaleCreationService } from './services/sale-creation/sale-creation.interface.service.js';
import { SaleCustomerAssignmentServiceImpl } from './services/sale-customer-assignment/sale-customer-assignment.implementation.service.js';
import { SaleCustomerAssignmentService } from './services/sale-customer-assignment/sale-customer-assignment.interface.service.js';
import { SaleCustomerRemovalServiceImpl } from './services/sale-customer-removal/sale-customer-removal.implementation.service.js';
import { SaleCustomerRemovalService } from './services/sale-customer-removal/sale-customer-removal.interface.service.js';
import { SaleIdValidationServiceImpl } from './services/sale-id-validation/sale-id-validation.implementation.service.js';
import { SaleIdValidationService } from './services/sale-id-validation/sale-id-validation.interface.service.js';
import { SaleManagerServiceImpl } from './services/sale-manager.implementation.service.js';
import { SaleManagerService } from './services/sale-manager.interface.service.js';

/** Dependencies shared by the customer sub-services. */
const SALE_CUSTOMER_DEPENDENCIES = [
  SaleChangeInvariantsService,
  SaleIdValidationService,
  SaleStateTransitionService,
];

/**
 * NestJS wiring only; the sale manager services themselves are
 * framework-independent, so dependencies are passed explicitly here.
 * Only the public contract is exported.
 */
@Module({
  imports: [SaleStateModule],
  providers: [
    {
      provide: SaleChangeInvariantsService,
      useFactory: (saleState: SaleStateService) =>
        new SaleChangeInvariantsServiceImpl(saleState),
      inject: [SaleStateService],
    },
    {
      provide: SaleIdValidationService,
      useFactory: (changeInvariants: SaleChangeInvariantsService) =>
        new SaleIdValidationServiceImpl(changeInvariants),
      inject: [SaleChangeInvariantsService],
    },
    {
      provide: SaleCreationService,
      useFactory: (
        changeInvariants: SaleChangeInvariantsService,
        saleIdValidation: SaleIdValidationService,
        saleState: SaleStateService,
      ) =>
        new SaleCreationServiceImpl(
          changeInvariants,
          saleIdValidation,
          saleState,
        ),
      inject: [
        SaleChangeInvariantsService,
        SaleIdValidationService,
        SaleStateService,
      ],
    },
    {
      provide: SaleCustomerAssignmentService,
      useFactory: (
        changeInvariants: SaleChangeInvariantsService,
        saleIdValidation: SaleIdValidationService,
        transition: SaleStateTransitionService,
      ) =>
        new SaleCustomerAssignmentServiceImpl(
          changeInvariants,
          saleIdValidation,
          transition,
        ),
      inject: SALE_CUSTOMER_DEPENDENCIES,
    },
    {
      provide: SaleCustomerRemovalService,
      useFactory: (
        changeInvariants: SaleChangeInvariantsService,
        saleIdValidation: SaleIdValidationService,
        transition: SaleStateTransitionService,
      ) =>
        new SaleCustomerRemovalServiceImpl(
          changeInvariants,
          saleIdValidation,
          transition,
        ),
      inject: SALE_CUSTOMER_DEPENDENCIES,
    },
    {
      provide: SaleManagerService,
      useFactory: (
        creation: SaleCreationService,
        customerAssignment: SaleCustomerAssignmentService,
        customerRemoval: SaleCustomerRemovalService,
      ) =>
        new SaleManagerServiceImpl(
          creation,
          customerAssignment,
          customerRemoval,
        ),
      inject: [
        SaleCreationService,
        SaleCustomerAssignmentService,
        SaleCustomerRemovalService,
      ],
    },
  ],
  exports: [SaleManagerService],
})
export class SaleManagerModule {}
