import {
  Category,
  CategoryChangeResult,
  CategoryDetailsUpdate,
  NewCategoryDefinition,
} from '../types/category-manager.types.js';

/**
 * Category Manager: creates, organizes and maintains the classification of
 * products in the catalog. Categories turn a flat list of products into
 * meaningful business groups (Electronics > Computers > Laptops, Clothing,
 * Furniture, ...), arranged as a tree.
 *
 * This is the public contract. Its work is split across focused
 * sub-services, one folder each:
 * - category-invariants      every category and hierarchy rule
 * - category-creation        new top-level or sub-categories
 * - category-details-update  rename, describe
 * - category-relocation      move a category (and its sub-tree)
 * - category-archival        retire a category
 * - category-hierarchy       path and sub-categories of a category
 *
 * Every operation receives the existing categories it must check against
 * and never modifies them; changes return a new immutable category and the
 * fields that changed. Storing categories is the caller's job.
 *
 * Every operation is synchronous, deterministic and framework-independent.
 */
export abstract class CategoryManagerService {
  /** @see CategoryCreationService.createCategory */
  abstract createCategory(
    definition: NewCategoryDefinition,
    categories: readonly Category[],
  ): Category;

  /** @see CategoryDetailsUpdateService.updateCategoryDetails */
  abstract updateCategoryDetails(
    category: Category,
    request: CategoryDetailsUpdate,
    categories: readonly Category[],
  ): CategoryChangeResult;

  /** @see CategoryRelocationService.moveCategory */
  abstract moveCategory(
    category: Category,
    parentCategoryId: string | null,
    categories: readonly Category[],
  ): CategoryChangeResult;

  /** @see CategoryArchivalService.archiveCategory */
  abstract archiveCategory(
    category: Category,
    categories: readonly Category[],
  ): CategoryChangeResult;

  /** @see CategoryHierarchyService.getCategoryPath */
  abstract getCategoryPath(
    category: Category,
    categories: readonly Category[],
  ): readonly Category[];

  /** @see CategoryHierarchyService.getChildCategories */
  abstract getChildCategories(
    category: Category,
    categories: readonly Category[],
  ): readonly Category[];
}
