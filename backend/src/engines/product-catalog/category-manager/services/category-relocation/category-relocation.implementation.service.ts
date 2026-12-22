import {
  Category,
  CategoryChangeResult,
} from '../../types/category-manager.types.js';
import { buildCategoryChangeResult } from '../../utils/category-manager.utils.js';
import { CategoryInvariantsService } from '../category-invariants/category-invariants.interface.service.js';
import { CategoryRelocationService } from './category-relocation.interface.service.js';

export class CategoryRelocationServiceImpl extends CategoryRelocationService {
  constructor(private readonly invariants: CategoryInvariantsService) {
    super();
  }

  /** Modifiable -> new parent field -> placement -> sibling name. */
  moveCategory(
    category: Category,
    parentCategoryId: string | null,
    categories: readonly Category[],
  ): CategoryChangeResult {
    this.invariants.validateCategoryIsModifiable(category, categories);

    const next: Category = Object.freeze({ ...category, parentCategoryId });
    this.invariants.validateCategory(next);
    this.invariants.validateCategoryPlacement(next, categories);
    this.invariants.validateCategoryNameIsUniqueAmongSiblings(next, categories);
    return buildCategoryChangeResult(category, next, ['parentCategoryId']);
  }
}
