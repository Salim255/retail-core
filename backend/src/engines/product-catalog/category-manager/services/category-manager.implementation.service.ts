import { Category } from '../types/category.type.js';
import { CategoryChangeResult } from '../types/category-change-result.type.js';
import { CategoryInformationUpdate } from '../types/category-information-update.type.js';
import { NewCategoryDefinition } from '../types/new-category-definition.type.js';
import { CategoryActivationService } from './category-activation/category-activation.interface.service.js';
import { CategoryAssignmentValidationService } from './category-assignment-validation/category-assignment-validation.interface.service.js';
import { CategoryCreationService } from './category-creation/category-creation.interface.service.js';
import { CategoryDeactivationService } from './category-deactivation/category-deactivation.interface.service.js';
import { CategoryInformationUpdateService } from './category-information-update/category-information-update.interface.service.js';
import { CategoryManagerService } from './category-manager.interface.service.js';
import { CategoryRelocationService } from './category-relocation/category-relocation.interface.service.js';

/** Public entry point: delegates each operation to its sub-service. */
export class CategoryManagerServiceImpl extends CategoryManagerService {
  constructor(
    private readonly creation: CategoryCreationService,
    private readonly informationUpdate: CategoryInformationUpdateService,
    private readonly relocation: CategoryRelocationService,
    private readonly activation: CategoryActivationService,
    private readonly deactivation: CategoryDeactivationService,
    private readonly assignmentValidation: CategoryAssignmentValidationService,
  ) {
    super();
  }

  createCategory(
    definition: NewCategoryDefinition,
    categories: readonly Category[],
  ): Category {
    return this.creation.createCategory(definition, categories);
  }

  updateCategoryInformation(
    category: Category,
    request: CategoryInformationUpdate,
    categories: readonly Category[],
  ): CategoryChangeResult {
    return this.informationUpdate.updateCategoryInformation(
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

  activateCategory(
    category: Category,
    categories: readonly Category[],
  ): CategoryChangeResult {
    return this.activation.activateCategory(category, categories);
  }

  deactivateCategory(
    category: Category,
    categories: readonly Category[],
  ): CategoryChangeResult {
    return this.deactivation.deactivateCategory(category, categories);
  }

  validateCategoryAssignment(
    categoryId: string,
    categories: readonly Category[],
  ): void {
    this.assignmentValidation.validateCategoryAssignment(
      categoryId,
      categories,
    );
  }
}
