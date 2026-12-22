import {
  Category,
  CategoryChangeResult,
  CategoryInformationUpdate,
} from '../../types/category-manager.types.js';

/**
 * Category Information Update: modifies a category's name and description.
 * Only the fields present in the request change; ACTIVE and INACTIVE
 * categories can both be updated.
 */
export abstract class CategoryInformationUpdateService {
  /**
   * Applies the requested information changes.
   * @param categories the existing categories, used to check sibling names.
   * @returns the new immutable category and the fields that changed.
   * @throws InvalidCategoryError naming the violated rule.
   */
  abstract updateCategoryInformation(
    category: Category,
    request: CategoryInformationUpdate,
    categories: readonly Category[],
  ): CategoryChangeResult;
}
