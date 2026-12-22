import { Category } from '../../types/category.type.js';
import { CategoryChangeResult } from '../../types/category-change-result.type.js';

/**
 * Category Deactivation: disables a category for new assignments. The
 * category is kept, products already in it are not touched, and it can
 * still be renamed, moved or activated again.
 */
export abstract class CategoryDeactivationService {
  /**
   * Deactivates the category. Its subcategories must be INACTIVE first, so
   * an ACTIVE category never sits under an INACTIVE one.
   * @returns the new immutable category and ['status'], or [] if it was
   *   already INACTIVE.
   * @throws InvalidCategoryError naming the violated rule.
   */
  abstract deactivateCategory(
    category: Category,
    categories: readonly Category[],
  ): CategoryChangeResult;
}
