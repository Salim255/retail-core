import { Category } from '../../types/category.type.js';
import { CategoryChangeResult } from '../../types/category-change-result.type.js';
import { buildCategoryChangeResult } from '../../utils/category-manager.utils.js';
import { CategoryInvariantsService } from '../category-invariants/category-invariants.interface.service.js';
import { CategoryActivationService } from './category-activation.interface.service.js';

export class CategoryActivationServiceImpl extends CategoryActivationService {
  constructor(private readonly invariants: CategoryInvariantsService) {
    super();
  }

  /** Registered -> parent is ACTIVE (via placement of the active category). */
  activateCategory(
    category: Category,
    categories: readonly Category[],
  ): CategoryChangeResult {
    this.invariants.validateCategoryIsRegistered(category, categories);

    const next: Category = Object.freeze({ ...category, status: 'ACTIVE' });
    this.invariants.validateCategoryPlacement(next, categories);
    return buildCategoryChangeResult(category, next, ['status']);
  }
}
