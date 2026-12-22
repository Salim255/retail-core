import {
  Category,
  CategoryDetailsUpdate,
} from '../../types/category-manager.types.js';

/**
 * Category Invariants: the single place where category rules are enforced.
 *
 * Field invariants:
 * - categoryId is a non-blank string
 * - name is a non-blank string within the length limit
 * - description is a string within the length limit
 * - parentCategoryId is a non-blank string or null
 * - status is ACTIVE or ARCHIVED
 *
 * Catalog invariants:
 * - category ids are unique
 * - an ACTIVE category's name is unique among its ACTIVE siblings
 * - ARCHIVED categories are read-only
 *
 * Hierarchy invariants:
 * - a parent exists and is ACTIVE
 * - a category is never placed under itself or its own sub-categories
 * - the tree is at most MAX_CATEGORY_DEPTH levels deep
 * - a category with ACTIVE sub-categories cannot be archived
 *
 * Every method throws InvalidCategoryError naming the violated rule.
 */
export abstract class CategoryInvariantsService {
  /** Verifies a category's own fields, in field order. */
  abstract validateCategory(category: Category): void;

  /** Verifies the existing categories are given as a list. */
  abstract validateCategoryCollection(categories: readonly Category[]): void;

  /** Verifies a details update is an object with a name or description. */
  abstract validateCategoryDetailsUpdate(request: CategoryDetailsUpdate): void;

  /** Collection -> category fields -> the category exists in the collection. */
  abstract validateCategoryIsRegistered(
    category: Category,
    categories: readonly Category[],
  ): void;

  /** Registered -> not ARCHIVED. */
  abstract validateCategoryIsModifiable(
    category: Category,
    categories: readonly Category[],
  ): void;

  /** Verifies no other category already uses the category's id. */
  abstract validateCategoryIdIsUnique(
    category: Category,
    categories: readonly Category[],
  ): void;

  /**
   * Verifies the category's parent: exists -> ACTIVE -> no cycle ->
   * the category and its sub-categories stay within the depth limit.
   * A top-level category (null parent) always passes.
   */
  abstract validateCategoryPlacement(
    category: Category,
    categories: readonly Category[],
  ): void;

  /**
   * Verifies no other ACTIVE category under the same parent has the same
   * name, ignoring case and surrounding spaces.
   */
  abstract validateCategoryNameIsUniqueAmongSiblings(
    category: Category,
    categories: readonly Category[],
  ): void;

  /** Verifies the category has no ACTIVE sub-categories. */
  abstract validateCategoryCanBeArchived(
    category: Category,
    categories: readonly Category[],
  ): void;
}
