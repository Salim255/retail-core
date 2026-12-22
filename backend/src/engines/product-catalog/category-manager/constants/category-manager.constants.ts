import { CategoryErrorCode } from '../types/category-error-code.enum.js';
import { CategoryInformationUpdate } from '../types/category-information-update.type.js';
import { CategoryStatus } from '../types/category-status.type.js';

export const CATEGORY_STATUSES: readonly CategoryStatus[] = Object.freeze([
  'ACTIVE',
  'INACTIVE',
]);

/** Every new category starts ACTIVE, ready for business use. */
export const INITIAL_CATEGORY_STATUS: CategoryStatus = 'ACTIVE';

export const CATEGORY_NAME_MAX_LENGTH = 100;
export const CATEGORY_DESCRIPTION_MAX_LENGTH = 500;

/**
 * The deepest a category may sit; a root category is level 1
 * (Electronics > Computers > Laptops > Gaming > 17-inch is level 5).
 */
export const MAX_CATEGORY_DEPTH = 5;

/** The fields updateCategoryInformation may change. */
export const CATEGORY_INFORMATION_FIELDS: readonly (keyof CategoryInformationUpdate)[] =
  Object.freeze(['name', 'description']);

export const CATEGORY_ERROR_MESSAGES: Readonly<
  Record<CategoryErrorCode, string>
> = Object.freeze({
  [CategoryErrorCode.INVALID_REQUEST]: 'Category request must be an object',
  [CategoryErrorCode.NO_FIELDS_TO_UPDATE]:
    'Category update request must contain at least one field to change',
  [CategoryErrorCode.INVALID_CATEGORY_COLLECTION]:
    'Existing categories must be given as a list',
  [CategoryErrorCode.INVALID_CATEGORY]: 'Category must be an object',
  [CategoryErrorCode.INVALID_CATEGORY_ID]:
    'Category id must be a non-blank string',
  [CategoryErrorCode.INVALID_CATEGORY_NAME]: `Category name must be a non-blank string of at most ${CATEGORY_NAME_MAX_LENGTH} characters`,
  [CategoryErrorCode.INVALID_CATEGORY_DESCRIPTION]: `Category description must be a string of at most ${CATEGORY_DESCRIPTION_MAX_LENGTH} characters`,
  [CategoryErrorCode.INVALID_PARENT_CATEGORY_ID]:
    'Parent category id must be a non-blank string or null',
  [CategoryErrorCode.INVALID_CATEGORY_STATUS]: `Category status must be one of ${CATEGORY_STATUSES.join(', ')}`,
  [CategoryErrorCode.DUPLICATE_CATEGORY_ID]:
    'A category with this id already exists',
  [CategoryErrorCode.CATEGORY_NOT_FOUND]:
    'Category is not among the existing categories',
  [CategoryErrorCode.DUPLICATE_SIBLING_CATEGORY_NAME]:
    'A category with this name already exists under the same parent',
  [CategoryErrorCode.PARENT_CATEGORY_NOT_FOUND]:
    'Parent category is not among the existing categories',
  [CategoryErrorCode.PARENT_CATEGORY_INACTIVE]:
    'An active category cannot sit under an inactive category',
  [CategoryErrorCode.CATEGORY_CYCLE_NOT_ALLOWED]:
    'A category cannot be placed under itself or one of its subcategories',
  [CategoryErrorCode.MAX_CATEGORY_DEPTH_EXCEEDED]: `Categories cannot be nested more than ${MAX_CATEGORY_DEPTH} levels deep`,
  [CategoryErrorCode.CATEGORY_HAS_ACTIVE_CHILDREN]:
    'A category with active subcategories cannot be deactivated',
  [CategoryErrorCode.CATEGORY_INACTIVE]:
    'Products cannot be assigned to an inactive category',
});
