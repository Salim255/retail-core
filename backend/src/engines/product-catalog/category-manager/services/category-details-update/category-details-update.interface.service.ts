import {
  Category,
  CategoryChangeResult,
  CategoryDetailsUpdate,
} from '../../types/category-manager.types.js';

/**
 * Category Details Update: renames a category or changes its description.
 * Only the fields present in the request change.
 */
export abstract class CategoryDetailsUpdateService {
  /**
   * Applies the requested detail changes.
   * @param categories the existing categories, used to check sibling names.
   * @returns the new immutable category and the fields that changed.
   * @throws InvalidCategoryError naming the violated rule.
   */
  abstract updateCategoryDetails(
    category: Category,
    request: CategoryDetailsUpdate,
    categories: readonly Category[],
  ): CategoryChangeResult;
}
