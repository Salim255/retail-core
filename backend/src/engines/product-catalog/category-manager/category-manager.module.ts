import { Module } from '@nestjs/common';
import { CategoryArchivalServiceImpl } from './services/category-archival/category-archival.implementation.service.js';
import { CategoryArchivalService } from './services/category-archival/category-archival.interface.service.js';
import { CategoryCreationServiceImpl } from './services/category-creation/category-creation.implementation.service.js';
import { CategoryCreationService } from './services/category-creation/category-creation.interface.service.js';
import { CategoryDetailsUpdateServiceImpl } from './services/category-details-update/category-details-update.implementation.service.js';
import { CategoryDetailsUpdateService } from './services/category-details-update/category-details-update.interface.service.js';
import { CategoryHierarchyServiceImpl } from './services/category-hierarchy/category-hierarchy.implementation.service.js';
import { CategoryHierarchyService } from './services/category-hierarchy/category-hierarchy.interface.service.js';
import { CategoryInvariantsServiceImpl } from './services/category-invariants/category-invariants.implementation.service.js';
import { CategoryInvariantsService } from './services/category-invariants/category-invariants.interface.service.js';
import { CategoryManagerServiceImpl } from './services/category-manager.implementation.service.js';
import { CategoryManagerService } from './services/category-manager.interface.service.js';
import { CategoryRelocationServiceImpl } from './services/category-relocation/category-relocation.implementation.service.js';
import { CategoryRelocationService } from './services/category-relocation/category-relocation.interface.service.js';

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
    {
      provide: CategoryCreationService,
      useFactory: (invariants: CategoryInvariantsService) =>
        new CategoryCreationServiceImpl(invariants),
      inject: [CategoryInvariantsService],
    },
    {
      provide: CategoryDetailsUpdateService,
      useFactory: (invariants: CategoryInvariantsService) =>
        new CategoryDetailsUpdateServiceImpl(invariants),
      inject: [CategoryInvariantsService],
    },
    {
      provide: CategoryRelocationService,
      useFactory: (invariants: CategoryInvariantsService) =>
        new CategoryRelocationServiceImpl(invariants),
      inject: [CategoryInvariantsService],
    },
    {
      provide: CategoryArchivalService,
      useFactory: (invariants: CategoryInvariantsService) =>
        new CategoryArchivalServiceImpl(invariants),
      inject: [CategoryInvariantsService],
    },
    {
      provide: CategoryHierarchyService,
      useFactory: (invariants: CategoryInvariantsService) =>
        new CategoryHierarchyServiceImpl(invariants),
      inject: [CategoryInvariantsService],
    },
    {
      provide: CategoryManagerService,
      useFactory: (
        creation: CategoryCreationService,
        detailsUpdate: CategoryDetailsUpdateService,
        relocation: CategoryRelocationService,
        archival: CategoryArchivalService,
        hierarchy: CategoryHierarchyService,
      ) =>
        new CategoryManagerServiceImpl(
          creation,
          detailsUpdate,
          relocation,
          archival,
          hierarchy,
        ),
      inject: [
        CategoryCreationService,
        CategoryDetailsUpdateService,
        CategoryRelocationService,
        CategoryArchivalService,
        CategoryHierarchyService,
      ],
    },
  ],
  exports: [CategoryManagerService],
})
export class CategoryManagerModule {}
