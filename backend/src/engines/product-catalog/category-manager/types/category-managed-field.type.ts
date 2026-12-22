import { CategoryInformationUpdate } from './category-information-update.type.js';

/** A category field the Category Manager may change. */
export type CategoryManagedField =
  keyof CategoryInformationUpdate | 'parentCategoryId' | 'status';
