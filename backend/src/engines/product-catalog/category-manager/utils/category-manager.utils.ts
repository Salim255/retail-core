import { CATEGORY_STATUSES } from '../constants/category-manager.constants.js';
import { Category } from '../types/category.type.js';
import { CategoryChangeResult } from '../types/category-change-result.type.js';
import { CategoryManagedField } from '../types/category-managed-field.type.js';
import { CategoryStatus } from '../types/category-status.type.js';
import { deepFreeze } from '../../../../shared/utils/deep-freeze.utils.js';

export function isNonBlankString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function isCategoryStatus(value: unknown): value is CategoryStatus {
  return CATEGORY_STATUSES.includes(value as CategoryStatus);
}

/** Names compare without surrounding spaces and case: "Laptops" = " laptops". */
export function normalizeCategoryName(name: string): string {
  return name.trim().toLocaleLowerCase();
}

export function findCategoryById(
  categories: readonly Category[],
  categoryId: string,
): Category | undefined {
  return categories.find((category) => category.categoryId === categoryId);
}

/**
 * The ids from `parentCategoryId` up to its top-level ancestor, nearest
 * first. Stops at a missing category, or at an id already seen, so a
 * broken collection can never loop forever.
 */
export function collectAncestorIds(
  parentCategoryId: string | null,
  categories: readonly Category[],
): string[] {
  const ancestorIds: string[] = [];
  let currentId = parentCategoryId;
  while (currentId !== null && !ancestorIds.includes(currentId)) {
    ancestorIds.push(currentId);
    currentId =
      findCategoryById(categories, currentId)?.parentCategoryId ?? null;
  }
  return ancestorIds;
}

/** The direct sub-categories of a category, in collection order. */
export function findChildCategories(
  categoryId: string,
  categories: readonly Category[],
): Category[] {
  return categories.filter(
    (category) => category.parentCategoryId === categoryId,
  );
}

/**
 * How many levels a category and its sub-categories span: 1 for a
 * category without sub-categories.
 */
export function measureSubtreeHeight(
  categoryId: string,
  categories: readonly Category[],
  visited: ReadonlySet<string> = new Set(),
): number {
  if (visited.has(categoryId)) return 0;
  const seen = new Set(visited).add(categoryId);
  const childHeights = findChildCategories(categoryId, categories).map(
    (child) => measureSubtreeHeight(child.categoryId, categories, seen),
  );
  return 1 + Math.max(0, ...childHeights);
}

/** Builds the frozen result, listing the given fields that changed. */
export function buildCategoryChangeResult(
  before: Category,
  after: Category,
  fields: readonly CategoryManagedField[],
): CategoryChangeResult {
  return deepFreeze({
    category: after,
    changedFields: fields.filter((field) => before[field] !== after[field]),
  });
}
