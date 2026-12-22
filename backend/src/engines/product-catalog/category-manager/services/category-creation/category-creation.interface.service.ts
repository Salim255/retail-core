import { Category } from '../../types/category.type.js';
import { NewCategoryDefinition } from '../../types/new-category-definition.type.js';

/**
 * Category Creation: adds a root category, or a subcategory under an
 * existing ACTIVE parent. New categories start ACTIVE.
 */
export abstract class CategoryCreationService {
  /**
   * Creates a validated, immutable category.
   * @param categories the existing categories, used to check the id, the
   *   parent and sibling names; never modified.
   * @throws InvalidCategoryError naming the violated rule.
   */
  abstract createCategory(
    definition: NewCategoryDefinition,
    categories: readonly Category[],
  ): Category;
}
