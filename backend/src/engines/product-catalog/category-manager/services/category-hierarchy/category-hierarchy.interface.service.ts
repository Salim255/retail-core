import { Category } from '../../types/category-manager.types.js';

/**
 * Category Hierarchy: answers where a category sits in the tree. Read-only;
 * works for ACTIVE and ARCHIVED categories alike.
 */
export abstract class CategoryHierarchyService {
  /**
   * The categories from the top level down to and including this one,
   * e.g. [Electronics, Computers, Laptops], as a frozen list.
   * @throws InvalidCategoryError if the category is invalid or not registered.
   */
  abstract getCategoryPath(
    category: Category,
    categories: readonly Category[],
  ): readonly Category[];

  /**
   * The direct sub-categories of this category, as a frozen list.
   * @throws InvalidCategoryError if the category is invalid or not registered.
   */
  abstract getChildCategories(
    category: Category,
    categories: readonly Category[],
  ): readonly Category[];
}
