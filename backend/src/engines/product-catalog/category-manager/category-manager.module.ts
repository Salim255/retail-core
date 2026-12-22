import { Module } from '@nestjs/common';
import { CategoryActivationServiceImpl } from './services/category-activation/category-activation.implementation.service.js';
import { CategoryActivationService } from './services/category-activation/category-activation.interface.service.js';
import { CategoryAssignmentValidationServiceImpl } from './services/category-assignment-validation/category-assignment-validation.implementation.service.js';
import { CategoryAssignmentValidationService } from './services/category-assignment-validation/category-assignment-validation.interface.service.js';
import { CategoryCreationServiceImpl } from './services/category-creation/category-creation.implementation.service.js';
import { CategoryCreationService } from './services/category-creation/category-creation.interface.service.js';
import { CategoryDeactivationServiceImpl } from './services/category-deactivation/category-deactivation.implementation.service.js';
import { CategoryDeactivationService } from './services/category-deactivation/category-deactivation.interface.service.js';
import { CategoryInformationUpdateServiceImpl } from './services/category-information-update/category-information-update.implementation.service.js';
import { CategoryInformationUpdateService } from './services/category-information-update/category-information-update.interface.service.js';
import { CategoryInvariantsServiceImpl } from './services/category-invariants/category-invariants.implementation.service.js';
import { CategoryInvariantsService } from './services/category-invariants/category-invariants.interface.service.js';
import { CategoryManagerServiceImpl } from './services/category-manager.implementation.service.js';
import { CategoryManagerService } from './services/category-manager.interface.service.js';
import { CategoryRelocationServiceImpl } from './services/category-relocation/category-relocation.implementation.service.js';
import { CategoryRelocationService } from './services/category-relocation/category-relocation.interface.service.js';

/** Sub-services built from the invariants alone. */
const INVARIANT_BASED_SERVICES = [
  [CategoryCreationService, CategoryCreationServiceImpl],
  [CategoryInformationUpdateService, CategoryInformationUpdateServiceImpl],
  [CategoryRelocationService, CategoryRelocationServiceImpl],
  [CategoryActivationService, CategoryActivationServiceImpl],
  [CategoryDeactivationService, CategoryDeactivationServiceImpl],
  [
    CategoryAssignmentValidationService,
    CategoryAssignmentValidationServiceImpl,
  ],
] as const;

/**
 * NestJS wiring only; the category manager services themselves are
 * framework-independent, so dependencies are passed explicitly here.
 * Only the public contract is exported.
 */
@Module({
  providers: [
    {
      provide: CategoryInvariantsService,
      useClass: CategoryInvariantsServiceImpl,
    },
    ...INVARIANT_BASED_SERVICES.map(([contract, Implementation]) => ({
      provide: contract,
      useFactory: (invariants: CategoryInvariantsService) =>
        new Implementation(invariants),
      inject: [CategoryInvariantsService],
    })),
    {
      provide: CategoryManagerService,
      useFactory: (
        creation: CategoryCreationService,
        informationUpdate: CategoryInformationUpdateService,
        relocation: CategoryRelocationService,
        activation: CategoryActivationService,
        deactivation: CategoryDeactivationService,
        assignmentValidation: CategoryAssignmentValidationService,
      ) =>
        new CategoryManagerServiceImpl(
          creation,
          informationUpdate,
          relocation,
          activation,
          deactivation,
          assignmentValidation,
        ),
      inject: [
        CategoryCreationService,
        CategoryInformationUpdateService,
        CategoryRelocationService,
        CategoryActivationService,
        CategoryDeactivationService,
        CategoryAssignmentValidationService,
      ],
    },
  ],
  exports: [CategoryManagerService],
})
export class CategoryManagerModule {}
