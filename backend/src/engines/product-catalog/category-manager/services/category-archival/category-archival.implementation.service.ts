import {
  Category,
  CategoryChangeResult,
} from '../../types/category-manager.types.js';
import { buildCategoryChangeResult } from '../../utils/category-manager.utils.js';
import { CategoryInvariantsService } from '../category-invariants/category-invariants.interface.service.js';
import { CategoryArchivalService } from './category-archival.interface.service.js';

export class CategoryArchivalServiceImpl extends CategoryArchivalService {
  constructor(private readonly invariants: CategoryInvariantsService) {
    super();
  }

  /** Modifiable -> no active sub-categories. */
  archiveCategory(
    category: Category,
    categories: readonly Category[],
  ): CategoryChangeResult {
    this.invariants.validateCategoryIsModifiable(category, categories);
    this.invariants.validateCategoryCanBeArchived(category, categories);

    const next: Category = Object.freeze({ ...category, status: 'ARCHIVED' });
    return buildCategoryChangeResult(category, next, ['status']);
  }
}
