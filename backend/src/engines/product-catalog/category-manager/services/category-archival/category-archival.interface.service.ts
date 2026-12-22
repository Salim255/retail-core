import {
  Category,
  CategoryChangeResult,
} from '../../types/category-manager.types.js';

/**
 * Category Archival: retires a category that is no longer used. An archived
 * category is read-only and cannot receive new sub-categories; its name
 * becomes free for a new category under the same parent.
 */
export abstract class CategoryArchivalService {
  /**
   * Archives the category.
   * @param categories the existing categories, used to check that no ACTIVE
   *   sub-categories remain (archive or move them first).
   * @returns the new immutable category and ['status'].
   * @throws InvalidCategoryError naming the violated rule.
   */
  abstract archiveCategory(
    category: Category,
    categories: readonly Category[],
  ): CategoryChangeResult;
}
