/** ACTIVE categories accept products and sub-categories; ARCHIVED are read-only. */
export type CategoryStatus = 'ACTIVE' | 'ARCHIVED';

/**
 * A product classification. Categories form a tree: a category with no
 * parent is a top-level category (e.g. Electronics), others sit under a
 * parent (Electronics > Computers > Laptops).
 */
export interface Category {
  /** Permanent identity; products reference it as their categoryId. */
  readonly categoryId: string;
  /** Unique among the ACTIVE categories under the same parent. */
  readonly name: string;
  readonly description: string;
  /** The parent category, or null for a top-level category. */
  readonly parentCategoryId: string | null;
  readonly status: CategoryStatus;
}

/** What a caller supplies to create a category. */
export interface NewCategoryDefinition {
  readonly categoryId: string;
  readonly name: string;
  /** Defaults to ''. */
  readonly description?: string;
  /** Defaults to null (top-level). */
  readonly parentCategoryId?: string | null;
}

/** Descriptive information that can be updated together. */
export interface CategoryDetailsUpdate {
  readonly name?: string;
  readonly description?: string;
}

/** A category field the Category Manager may change. */
export type CategoryManagedField =
  keyof CategoryDetailsUpdate | 'parentCategoryId' | 'status';

/** The outcome of a change: the new category and which fields changed. */
export interface CategoryChangeResult {
  readonly category: Category;
  /** Fields whose value actually changed; empty if none did. */
  readonly changedFields: readonly CategoryManagedField[];
}

/** Identifies which category rule was violated. */
export enum CategoryErrorCode {
  // request
  INVALID_REQUEST = 'INVALID_REQUEST',
  NO_FIELDS_TO_UPDATE = 'NO_FIELDS_TO_UPDATE',
  INVALID_CATEGORY_COLLECTION = 'INVALID_CATEGORY_COLLECTION',
  // fields
  INVALID_CATEGORY = 'INVALID_CATEGORY',
  INVALID_CATEGORY_ID = 'INVALID_CATEGORY_ID',
  INVALID_CATEGORY_NAME = 'INVALID_CATEGORY_NAME',
  INVALID_CATEGORY_DESCRIPTION = 'INVALID_CATEGORY_DESCRIPTION',
  INVALID_PARENT_CATEGORY_ID = 'INVALID_PARENT_CATEGORY_ID',
  INVALID_CATEGORY_STATUS = 'INVALID_CATEGORY_STATUS',
  // catalog
  DUPLICATE_CATEGORY_ID = 'DUPLICATE_CATEGORY_ID',
  CATEGORY_NOT_FOUND = 'CATEGORY_NOT_FOUND',
  CATEGORY_ARCHIVED = 'CATEGORY_ARCHIVED',
  DUPLICATE_SIBLING_CATEGORY_NAME = 'DUPLICATE_SIBLING_CATEGORY_NAME',
  // hierarchy
  PARENT_CATEGORY_NOT_FOUND = 'PARENT_CATEGORY_NOT_FOUND',
  PARENT_CATEGORY_ARCHIVED = 'PARENT_CATEGORY_ARCHIVED',
  CATEGORY_CYCLE_NOT_ALLOWED = 'CATEGORY_CYCLE_NOT_ALLOWED',
  MAX_CATEGORY_DEPTH_EXCEEDED = 'MAX_CATEGORY_DEPTH_EXCEEDED',
  CATEGORY_HAS_ACTIVE_CHILDREN = 'CATEGORY_HAS_ACTIVE_CHILDREN',
}
