import { CategoryStatus } from './category-status.type.js';

/**
 * A product classification. Categories form a tree: a root category has no
 * parent (e.g. Electronics), a subcategory sits under a parent
 * (Electronics > Computers > Laptops).
 */
export interface Category {
  /** Permanent identity; products reference it as their categoryId. */
  readonly categoryId: string;
  /** Unique among the categories under the same parent. */
  readonly name: string;
  readonly description: string;
  /** The parent category, or null for a root category. */
  readonly parentCategoryId: string | null;
  readonly status: CategoryStatus;
}
