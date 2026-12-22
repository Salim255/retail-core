import { CATEGORY_INFORMATION_FIELDS } from '../../constants/category-manager.constants.js';
import { Category } from '../../types/category.type.js';
import { CategoryChangeResult } from '../../types/category-change-result.type.js';
import { CategoryInformationUpdate } from '../../types/category-information-update.type.js';
import { buildCategoryChangeResult } from '../../utils/category-manager.utils.js';
import { CategoryInvariantsService } from '../category-invariants/category-invariants.interface.service.js';
import { CategoryInformationUpdateService } from './category-information-update.interface.service.js';

export class CategoryInformationUpdateServiceImpl extends CategoryInformationUpdateService {
  constructor(private readonly invariants: CategoryInvariantsService) {
    super();
  }

  /** Request -> registered -> new fields -> sibling name. */
  updateCategoryInformation(
    category: Category,
    request: CategoryInformationUpdate,
    categories: readonly Category[],
  ): CategoryChangeResult {
    this.invariants.validateCategoryInformationUpdate(request);
    this.invariants.validateCategoryIsRegistered(category, categories);

    const next: Category = Object.freeze({
      ...category,
      name: request.name ?? category.name,
      description: request.description ?? category.description,
    });
    this.invariants.validateCategory(next);
    this.invariants.validateCategoryNameIsUniqueAmongSiblings(next, categories);
    return buildCategoryChangeResult(
      category,
      next,
      CATEGORY_INFORMATION_FIELDS,
    );
  }
}
