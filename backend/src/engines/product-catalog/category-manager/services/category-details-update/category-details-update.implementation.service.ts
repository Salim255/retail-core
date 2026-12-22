import { CATEGORY_DETAIL_FIELDS } from '../../constants/category-manager.constants.js';
import {
  Category,
  CategoryChangeResult,
  CategoryDetailsUpdate,
} from '../../types/category-manager.types.js';
import { buildCategoryChangeResult } from '../../utils/category-manager.utils.js';
import { CategoryInvariantsService } from '../category-invariants/category-invariants.interface.service.js';
import { CategoryDetailsUpdateService } from './category-details-update.interface.service.js';

export class CategoryDetailsUpdateServiceImpl extends CategoryDetailsUpdateService {
  constructor(private readonly invariants: CategoryInvariantsService) {
    super();
  }

  /** Request -> modifiable -> new fields -> sibling name. */
  updateCategoryDetails(
    category: Category,
    request: CategoryDetailsUpdate,
    categories: readonly Category[],
  ): CategoryChangeResult {
    this.invariants.validateCategoryDetailsUpdate(request);
    this.invariants.validateCategoryIsModifiable(category, categories);

    const next: Category = Object.freeze({
      ...category,
      name: request.name ?? category.name,
      description: request.description ?? category.description,
    });
    this.invariants.validateCategory(next);
    this.invariants.validateCategoryNameIsUniqueAmongSiblings(next, categories);
    return buildCategoryChangeResult(category, next, CATEGORY_DETAIL_FIELDS);
  }
}
