import { Category } from '../../types/category-manager.types.js';
import {
  collectAncestorIds,
  findCategoryById,
  findChildCategories,
} from '../../utils/category-manager.utils.js';
import { CategoryInvariantsService } from '../category-invariants/category-invariants.interface.service.js';
import { CategoryHierarchyService } from './category-hierarchy.interface.service.js';

export class CategoryHierarchyServiceImpl extends CategoryHierarchyService {
  constructor(private readonly invariants: CategoryInvariantsService) {
    super();
  }

  getCategoryPath(
    category: Category,
    categories: readonly Category[],
  ): readonly Category[] {
    this.invariants.validateCategoryIsRegistered(category, categories);

    const ancestors = collectAncestorIds(category.parentCategoryId, categories)
      .reverse()
      .map((id) => findCategoryById(categories, id))
      .filter((ancestor): ancestor is Category => ancestor !== undefined);
    return Object.freeze([...ancestors, category]);
  }

  getChildCategories(
    category: Category,
    categories: readonly Category[],
  ): readonly Category[] {
    this.invariants.validateCategoryIsRegistered(category, categories);
    return Object.freeze(findChildCategories(category.categoryId, categories));
  }
}
