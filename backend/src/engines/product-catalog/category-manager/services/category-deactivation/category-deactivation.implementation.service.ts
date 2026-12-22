import { Category } from '../../types/category.type.js';
import { CategoryChangeResult } from '../../types/category-change-result.type.js';
import { buildCategoryChangeResult } from '../../utils/category-manager.utils.js';
import { CategoryInvariantsService } from '../category-invariants/category-invariants.interface.service.js';
import { CategoryDeactivationService } from './category-deactivation.interface.service.js';

export class CategoryDeactivationServiceImpl extends CategoryDeactivationService {
  constructor(private readonly invariants: CategoryInvariantsService) {
    super();
  }

  /** Registered -> no active subcategories. */
  deactivateCategory(
    category: Category,
    categories: readonly Category[],
  ): CategoryChangeResult {
    this.invariants.validateCategoryIsRegistered(category, categories);
    this.invariants.validateCategoryCanBeDeactivated(category, categories);

    const next: Category = Object.freeze({ ...category, status: 'INACTIVE' });
    return buildCategoryChangeResult(category, next, ['status']);
  }
}
