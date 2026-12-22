import { NewProductDefinition } from '../../product-state/types/new-product-definition.type.js';
import { ProductState } from '../../product-state/types/product-state.type.js';
import { ProductCategoryAssignment } from '../types/product-category-assignment.type.js';
import { ProductDetailsUpdate } from '../types/product-details-update.type.js';
import { ProductUpdateResult } from '../types/product-update-result.type.js';
import { ProductCategoryAssignmentService } from './product-category-assignment/product-category-assignment.interface.service.js';
import { ProductCreationService } from './product-creation/product-creation.interface.service.js';
import { ProductDetailsUpdateService } from './product-details-update/product-details-update.interface.service.js';
import { ProductManagerService } from './product-manager.interface.service.js';

/** Public entry point: delegates each operation to its sub-service. */
export class ProductManagerServiceImpl extends ProductManagerService {
  constructor(
    private readonly creation: ProductCreationService,
    private readonly detailsUpdate: ProductDetailsUpdateService,
    private readonly categoryAssignment: ProductCategoryAssignmentService,
  ) {
    super();
  }

  createProduct(definition: NewProductDefinition): ProductState {
    return this.creation.createProduct(definition);
  }

  updateProductDetails(
    state: ProductState,
    request: ProductDetailsUpdate,
  ): ProductUpdateResult {
    return this.detailsUpdate.updateProductDetails(state, request);
  }

  assignProductCategory(
    state: ProductState,
    categoryId: ProductCategoryAssignment,
  ): ProductUpdateResult {
    return this.categoryAssignment.assignProductCategory(state, categoryId);
  }
}
