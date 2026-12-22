import {
  Category,
  CategoryChangeResult,
} from '../../types/category-manager.types.js';

/**
 * Category Relocation: reorganizes the tree by moving a category, together
 * with its sub-categories, under another parent or to the top level.
 */
export abstract class CategoryRelocationService {
  /**
   * Moves the category under `parentCategoryId`, or to the top level when
   * it is null. Its sub-categories move with it.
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
