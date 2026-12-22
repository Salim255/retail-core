import { Category } from '../../types/category.type.js';
import { CategoryChangeResult } from '../../types/category-change-result.type.js';

/**
 * Category Relocation: changes a category's parent, moving it together with
 * its subcategories under another parent or to the root level.
 */
export abstract class CategoryRelocationService {
  /**
   * Moves the category under `parentCategoryId`, or to the root level when
   * it is null. Its subcategories move with it. An ACTIVE category can only
   * move under an ACTIVE parent.
   * @param categories the existing categories, used to check the parent,
   *   cycles, depth and sibling names.
   * @returns the new immutable category and ['parentCategoryId'] if it
   *   moved, [] if it was already there.
   * @throws InvalidCategoryError naming the violated rule.
   */
  abstract moveCategory(
    category: Category,
    parentCategoryId: string | null,
    categories: readonly Category[],
  ): CategoryChangeResult;
}
