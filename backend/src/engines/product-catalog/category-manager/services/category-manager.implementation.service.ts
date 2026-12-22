import {
  Category,
  CategoryChangeResult,
  CategoryDetailsUpdate,
  NewCategoryDefinition,
} from '../types/category-manager.types.js';
import { CategoryArchivalService } from './category-archival/category-archival.interface.service.js';
import { CategoryCreationService } from './category-creation/category-creation.interface.service.js';
import { CategoryDetailsUpdateService } from './category-details-update/category-details-update.interface.service.js';
import { CategoryHierarchyService } from './category-hierarchy/category-hierarchy.interface.service.js';
import { CategoryManagerService } from './category-manager.interface.service.js';
import { CategoryRelocationService } from './category-relocation/category-relocation.interface.service.js';

/** Public entry point: delegates each operation to its sub-service. */
export class CategoryManagerServiceImpl extends CategoryManagerService {
  constructor(
    private readonly creation: CategoryCreationService,
    private readonly detailsUpdate: CategoryDetailsUpdateService,
    private readonly relocation: CategoryRelocationService,
    private readonly archival: CategoryArchivalService,
    private readonly hierarchy: CategoryHierarchyService,
  ) {
    super();
  }

  createCategory(
    definition: NewCategoryDefinition,
    categories: readonly Category[],
  ): Category {
    return this.creation.createCategory(definition, categories);
  }

  updateCategoryDetails(
    category: Category,
    request: CategoryDetailsUpdate,
    categories: readonly Category[],
  ): CategoryChangeResult {
    return this.detailsUpdate.updateCategoryDetails(
      category,
      request,
      categories,
    );
  }

  moveCategory(
    category: Category,
    parentCategoryId: string | null,
    categories: readonly Category[],
  ): CategoryChangeResult {
    return this.relocation.moveCategory(category, parentCategoryId, categories);
  }

  archiveCategory(
    category: Category,
    categories: readonly Category[],
  ): CategoryChangeResult {
    return this.archival.archiveCategory(category, categories);
  }

  getCategoryPath(
    category: Category,
    categories: readonly Category[],
  ): readonly Category[] {
    return this.hierarchy.getCategoryPath(category, categories);
  }

  getChildCategories(
    category: Category,
    categories: readonly Category[],
  ): readonly Category[] {
    return this.hierarchy.getChildCategories(category, categories);
  }
}
