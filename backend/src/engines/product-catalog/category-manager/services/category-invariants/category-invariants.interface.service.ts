import { Category } from '../../types/category.type.js';
import { CategoryInformationUpdate } from '../../types/category-information-update.type.js';

/**
 * Category Invariants: the single place where category rules are enforced.
 *
 * Field invariants:
 * - categoryId is a non-blank string
 * - name is a non-blank string within the length limit
 * - description is a string within the length limit
 * - parentCategoryId is a non-blank string or null
 * - status is ACTIVE or INACTIVE
 *
 * Catalog invariants:
 * - category ids are unique
 * - a name is unique among the categories under the same parent
 *
 * Hierarchy invariants:
 * - a parent exists
 * - an ACTIVE category's parent is ACTIVE, so every ancestor of an
 *   ACTIVE category is ACTIVE too
 * - a category is never placed under itself or its own subcategories
 * - the tree is at most MAX_CATEGORY_DEPTH levels deep
 *
 * Status invariants:
 * - a category with ACTIVE subcategories cannot be deactivated
 * - products can only be assigned to ACTIVE categories
 *
 * Every method throws InvalidCategoryError naming the violated rule.
 */
export abstract class CategoryInvariantsService {
  /** Verifies a category's own fields, in field order. */
  abstract validateCategory(category: Category): void;

  /** Verifies the existing categories are given as a list. */
  abstract validateCategoryCollection(categories: readonly Category[]): void;

  /** Verifies an information update is an object with a name or description. */
  abstract validateCategoryInformationUpdate(
    request: CategoryInformationUpdate,
  ): void;

  /** Collection -> category fields -> the category exists in the collection. */
  abstract validateCategoryIsRegistered(
    category: Category,
    categories: readonly Category[],
  ): void;

  /** Verifies no other category already uses the category's id. */
  abstract validateCategoryIdIsUnique(
    category: Category,
    categories: readonly Category[],
  ): void;

  /**
   * Verifies the category's parent: exists -> ACTIVE if the category is
   * ACTIVE -> no cycle -> the category and its subcategories stay within
   * the depth limit. A root category (null parent) always passes.
   */
  abstract validateCategoryPlacement(
    category: Category,
    categories: readonly Category[],
  ): void;

  /**
   * Verifies no other category under the same parent has the same name,
   * ignoring case and surrounding spaces.
   */
  abstract validateCategoryNameIsUniqueAmongSiblings(
    category: Category,
    categories: readonly Category[],
  ): void;

  /** Verifies the category has no ACTIVE subcategories. */
  abstract validateCategoryCanBeDeactivated(
    category: Category,
    categories: readonly Category[],
  ): void;

  /** Verifies a product may be assigned to the category: it is ACTIVE. */
  abstract validateCategoryAcceptsProducts(category: Category): void;
}
