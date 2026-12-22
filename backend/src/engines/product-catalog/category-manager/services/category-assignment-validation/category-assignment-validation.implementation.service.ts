import { InvalidCategoryError } from '../../errors/category-manager.errors.js';
import {
  Category,
  CategoryErrorCode,
} from '../../types/category-manager.types.js';
import {
  findCategoryById,
  isNonBlankString,
} from '../../utils/category-manager.utils.js';
import { CategoryInvariantsService } from '../category-invariants/category-invariants.interface.service.js';
import { CategoryAssignmentValidationService } from './category-assignment-validation.interface.service.js';

export class CategoryAssignmentValidationServiceImpl extends CategoryAssignmentValidationService {
  constructor(private readonly invariants: CategoryInvariantsService) {
    super();
  }

  /** Collection -> id -> exists -> valid -> ACTIVE. */
  validateCategoryAssignment(
    categoryId: string,
    categories: readonly Category[],
  ): void {
    this.invariants.validateCategoryCollection(categories);
    if (!isNonBlankString(categoryId)) {
      throw new InvalidCategoryError(CategoryErrorCode.INVALID_CATEGORY_ID);
    }
    const category = findCategoryById(categories, categoryId);
    if (!category) {
      throw new InvalidCategoryError(CategoryErrorCode.CATEGORY_NOT_FOUND);
    }
    this.invariants.validateCategory(category);
    this.invariants.validateCategoryAcceptsProducts(category);
  }
}
