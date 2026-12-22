import {
  Category,
  CategoryChangeResult,
} from '../../types/category-manager.types.js';

/**
 * Category Activation: enables a category for business use, so products
 * and new subcategories can be assigned to it again.
 */
export abstract class CategoryActivationService {
  /**
   * Activates the category. Its parent must be ACTIVE (activate parents
   * first); its subcategories keep their own status.
   * @returns the new immutable category and ['status'], or [] if it was
   *   already ACTIVE.
   * @throws InvalidCategoryError naming the violated rule.
   */
  abstract activateCategory(
    category: Category,
    categories: readonly Category[],
  ): CategoryChangeResult;
}
