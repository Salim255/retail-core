import { INITIAL_CATEGORY_STATUS } from '../../constants/category-manager.constants.js';
import { InvalidCategoryError } from '../../errors/category-manager.errors.js';
import { Category } from '../../types/category.type.js';
import { CategoryErrorCode } from '../../types/category-error-code.enum.js';
import { NewCategoryDefinition } from '../../types/new-category-definition.type.js';
import { CategoryInvariantsService } from '../category-invariants/category-invariants.interface.service.js';
import { CategoryCreationService } from './category-creation.interface.service.js';

export class CategoryCreationServiceImpl extends CategoryCreationService {
  constructor(private readonly invariants: CategoryInvariantsService) {
    super();
  }

  /** Request -> collection -> fields -> unique id -> placement -> sibling name. */
  createCategory(
    definition: NewCategoryDefinition,
    categories: readonly Category[],
  ): Category {
    if (typeof definition !== 'object' || definition === null) {
      throw new InvalidCategoryError(CategoryErrorCode.INVALID_REQUEST);
    }
    this.invariants.validateCategoryCollection(categories);

    const category: Category = Object.freeze({
      categoryId: definition.categoryId,
      name: definition.name,
      description: definition.description ?? '',
      parentCategoryId: definition.parentCategoryId ?? null,
      status: INITIAL_CATEGORY_STATUS,
    });
    this.invariants.validateCategory(category);
    this.invariants.validateCategoryIdIsUnique(category, categories);
    this.invariants.validateCategoryPlacement(category, categories);
    this.invariants.validateCategoryNameIsUniqueAmongSiblings(
      category,
      categories,
    );
    return category;
  }
}
