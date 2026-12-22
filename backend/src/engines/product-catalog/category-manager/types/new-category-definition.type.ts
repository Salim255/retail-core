/** What a caller supplies to create a category. */
export interface NewCategoryDefinition {
  readonly categoryId: string;
  readonly name: string;
  /** Defaults to ''. */
  readonly description?: string;
  /** Defaults to null (root category). */
  readonly parentCategoryId?: string | null;
}
