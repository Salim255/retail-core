import {
  NewProductDefinition,
  ProductState,
} from '../../product-state/types/product-state.types.js';
import {
  ProductCategoryAssignment,
  ProductDetailsUpdate,
  ProductIdentifiersUpdate,
  ProductUpdateResult,
} from '../types/product-manager.types.js';
import { ProductCategoryAssignmentService } from './product-category-assignment/product-category-assignment.interface.service.js';
import { ProductCreationService } from './product-creation/product-creation.interface.service.js';
import { ProductDetailsUpdateService } from './product-details-update/product-details-update.interface.service.js';
import { ProductIdentifiersUpdateService } from './product-identifiers-update/product-identifiers-update.interface.service.js';
import { ProductManagerService } from './product-manager.interface.service.js';

/** Public entry point: delegates each operation to its sub-service. */
export class ProductManagerServiceImpl extends ProductManagerService {
  constructor(
    private readonly creation: ProductCreationService,
    private readonly detailsUpdate: ProductDetailsUpdateService,
    private readonly categoryAssignment: ProductCategoryAssignmentService,
    private readonly identifiersUpdate: ProductIdentifiersUpdateService,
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

  updateProductIdentifiers(
    state: ProductState,
    request: ProductIdentifiersUpdate,
  ): ProductUpdateResult {
    return this.identifiersUpdate.updateProductIdentifiers(state, request);
  }
}
