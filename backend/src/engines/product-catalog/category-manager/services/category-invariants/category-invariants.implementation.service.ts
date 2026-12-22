import {
  CATEGORY_DESCRIPTION_MAX_LENGTH,
  CATEGORY_DETAIL_FIELDS,
  CATEGORY_NAME_MAX_LENGTH,
  MAX_CATEGORY_DEPTH,
} from '../../constants/category-manager.constants.js';
import { InvalidCategoryError } from '../../errors/category-manager.errors.js';
import {
  Category,
  CategoryDetailsUpdate,
  CategoryErrorCode,
} from '../../types/category-manager.types.js';
import {
  collectAncestorIds,
  findCategoryById,
  findChildCategories,
  isCategoryStatus,
  isNonBlankString,
  measureSubtreeHeight,
  normalizeCategoryName,
} from '../../utils/category-manager.utils.js';
import { CategoryInvariantsService } from './category-invariants.interface.service.js';

export class CategoryInvariantsServiceImpl extends CategoryInvariantsService {
  validateCategory(category: Category): void {
    if (typeof category !== 'object' || category === null) {
      this.reject(CategoryErrorCode.INVALID_CATEGORY);
    }
    if (!isNonBlankString(category.categoryId)) {
      this.reject(CategoryErrorCode.INVALID_CATEGORY_ID);
    }
    if (
      !isNonBlankString(category.name) ||
      category.name.length > CATEGORY_NAME_MAX_LENGTH
    ) {
      this.reject(CategoryErrorCode.INVALID_CATEGORY_NAME);
    }
    if (
      typeof category.description !== 'string' ||
      category.description.length > CATEGORY_DESCRIPTION_MAX_LENGTH
    ) {
      this.reject(CategoryErrorCode.INVALID_CATEGORY_DESCRIPTION);
    }
    if (
      category.parentCategoryId !== null &&
      !isNonBlankString(category.parentCategoryId)
    ) {
      this.reject(CategoryErrorCode.INVALID_PARENT_CATEGORY_ID);
    }
    if (!isCategoryStatus(category.status)) {
      this.reject(CategoryErrorCode.INVALID_CATEGORY_STATUS);
    }
  }

  validateCategoryCollection(categories: readonly Category[]): void {
    if (!Array.isArray(categories)) {
      this.reject(CategoryErrorCode.INVALID_CATEGORY_COLLECTION);
    }
  }

  validateCategoryDetailsUpdate(request: CategoryDetailsUpdate): void {
    if (typeof request !== 'object' || request === null) {
      this.reject(CategoryErrorCode.INVALID_REQUEST);
    }
    if (CATEGORY_DETAIL_FIELDS.every((field) => request[field] === undefined)) {
      this.reject(CategoryErrorCode.NO_FIELDS_TO_UPDATE);
    }
  }

  validateCategoryIsRegistered(
    category: Category,
    categories: readonly Category[],
  ): void {
    this.validateCategoryCollection(categories);
    this.validateCategory(category);
    if (!findCategoryById(categories, category.categoryId)) {
      this.reject(CategoryErrorCode.CATEGORY_NOT_FOUND);
    }
  }

  validateCategoryIsModifiable(
    category: Category,
    categories: readonly Category[],
  ): void {
    this.validateCategoryIsRegistered(category, categories);
    if (category.status === 'ARCHIVED') {
      this.reject(CategoryErrorCode.CATEGORY_ARCHIVED);
    }
  }

  validateCategoryIdIsUnique(
    category: Category,
    categories: readonly Category[],
  ): void {
    if (findCategoryById(categories, category.categoryId)) {
      this.reject(CategoryErrorCode.DUPLICATE_CATEGORY_ID);
    }
  }

  validateCategoryPlacement(
    category: Category,
    categories: readonly Category[],
  ): void {
    if (category.parentCategoryId === null) return;

    const parent = findCategoryById(categories, category.parentCategoryId);
    if (!parent) {
      this.reject(CategoryErrorCode.PARENT_CATEGORY_NOT_FOUND);
    }
    if (parent.status === 'ARCHIVED') {
      this.reject(CategoryErrorCode.PARENT_CATEGORY_ARCHIVED);
    }
    const ancestorIds = collectAncestorIds(
      category.parentCategoryId,
      categories,
    );
    if (ancestorIds.includes(category.categoryId)) {
      this.reject(CategoryErrorCode.CATEGORY_CYCLE_NOT_ALLOWED);
    }
    const deepestLevel =
      ancestorIds.length +
      measureSubtreeHeight(category.categoryId, categories);
    if (deepestLevel > MAX_CATEGORY_DEPTH) {
      this.reject(CategoryErrorCode.MAX_CATEGORY_DEPTH_EXCEEDED);
    }
  }

  validateCategoryNameIsUniqueAmongSiblings(
    category: Category,
    categories: readonly Category[],
  ): void {
    const name = normalizeCategoryName(category.name);
    const nameTaken = categories.some(
      (other) =>
        other.categoryId !== category.categoryId &&
        other.status === 'ACTIVE' &&
        other.parentCategoryId === category.parentCategoryId &&
        normalizeCategoryName(other.name) === name,
    );
    if (nameTaken) {
      this.reject(CategoryErrorCode.DUPLICATE_SIBLING_CATEGORY_NAME);
    }
  }

  validateCategoryCanBeArchived(
    category: Category,
    categories: readonly Category[],
  ): void {
    const hasActiveChildren = findChildCategories(
      category.categoryId,
      categories,
    ).some((child) => child.status === 'ACTIVE');
    if (hasActiveChildren) {
      this.reject(CategoryErrorCode.CATEGORY_HAS_ACTIVE_CHILDREN);
    }
  }

  private reject(code: CategoryErrorCode): never {
    throw new InvalidCategoryError(code);
  }
}
