import { CategoryManagedField } from './category-managed-field.type.js';
import { Category } from './category.type.js';

/** The outcome of a change: the new category and which fields changed. */
export interface CategoryChangeResult {
  readonly category: Category;
  /** Fields whose value actually changed; empty if none did. */
  readonly changedFields: readonly CategoryManagedField[];
}
