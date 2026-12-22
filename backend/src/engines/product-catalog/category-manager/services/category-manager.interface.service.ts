import { Category } from '../types/category.type.js';
import { CategoryChangeResult } from '../types/category-change-result.type.js';
import { CategoryInformationUpdate } from '../types/category-information-update.type.js';
import { NewCategoryDefinition } from '../types/new-category-definition.type.js';

/**
 * Category Manager: creates, organizes and maintains the classification of
 * products in the catalog. Categories turn a flat list of products into
 * meaningful business groups (Electronics > Computers > Laptops, Clothing,
 * Furniture, ...), arranged as a tree.
 *
 * This is the public contract. Its work is split across focused
 * sub-services, one folder each:
 * - category-invariants             every category and hierarchy rule
 * - category-creation               root categories and subcategories
 * - category-information-update     name and description
 * - category-relocation             change a category's parent
 * - category-activation             enable for business use
 * - category-deactivation           disable for new assignments
 * - category-assignment-validation  can a product go in this category?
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

  /** @see CategoryInformationUpdateService.updateCategoryInformation */
  abstract updateCategoryInformation(
    category: Category,
    request: CategoryInformationUpdate,
    categories: readonly Category[],
  ): CategoryChangeResult;

  /** @see CategoryRelocationService.moveCategory */
  abstract moveCategory(
    category: Category,
    parentCategoryId: string | null,
    categories: readonly Category[],
  ): CategoryChangeResult;

  /** @see CategoryActivationService.activateCategory */
  abstract activateCategory(
    category: Category,
    categories: readonly Category[],
  ): CategoryChangeResult;

  /** @see CategoryDeactivationService.deactivateCategory */
  abstract deactivateCategory(
    category: Category,
    categories: readonly Category[],
  ): CategoryChangeResult;

  /** @see CategoryAssignmentValidationService.validateCategoryAssignment */
  abstract validateCategoryAssignment(
    categoryId: string,
    categories: readonly Category[],
  ): void;
}
