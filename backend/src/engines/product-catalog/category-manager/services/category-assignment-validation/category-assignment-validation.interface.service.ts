import { Category } from '../../types/category-manager.types.js';

/**
 * Category Assignment Validation: determines whether a product can be
 * assigned to a category. This is the check other catalog components (such
 * as the Product Manager) run before putting a product in a category.
 */
export abstract class CategoryAssignmentValidationService {
  /**
   * Verifies a product can be assigned to the category: the id is valid,
   * the category exists and it is ACTIVE. Because an ACTIVE category's
   * ancestors are always ACTIVE, its whole path is enabled too.
   * @throws InvalidCategoryError naming the violated rule.
   */
  abstract validateCategoryAssignment(
    categoryId: string,
    categories: readonly Category[],
  ): void;
}
