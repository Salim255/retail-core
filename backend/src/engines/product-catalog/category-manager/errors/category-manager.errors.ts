import { CATEGORY_ERROR_MESSAGES } from '../constants/category-manager.constants.js';
import { CategoryErrorCode } from '../types/category-error-code.enum.js';

/** Thrown when a category, or a change to it, breaks a rule. */
export class InvalidCategoryError extends Error {
  constructor(readonly code: CategoryErrorCode) {
    super(CATEGORY_ERROR_MESSAGES[code]);
    this.name = 'InvalidCategoryError';
  }
}
