import { ProductStateTransitionService } from '../../../product-state/services/product-state-transition/product-state-transition.interface.service.js';
import { ProductState } from '../../../product-state/types/product-state.type.js';
import { ProductCategoryAssignment } from '../../types/product-category-assignment.type.js';
import { ProductManagedField } from '../../types/product-managed-field.type.js';
import { ProductUpdateResult } from '../../types/product-update-result.type.js';
import {
  buildProductUpdateResult,
  buildProposedProductState,
} from '../../utils/product-manager.utils.js';
import { ProductChangeInvariantsService } from '../product-change-invariants/product-change-invariants.interface.service.js';
import { ProductCategoryAssignmentService } from './product-category-assignment.interface.service.js';

/** The only field a category assignment changes. */
const CATEGORY_FIELDS: readonly ProductManagedField[] = Object.freeze([
  'categoryId',
]);

export class ProductCategoryAssignmentServiceImpl extends ProductCategoryAssignmentService {
  constructor(
    private readonly changeInvariants: ProductChangeInvariantsService,
    private readonly productStateTransition: ProductStateTransitionService,
  ) {
    super();
  }

  assignProductCategory(
    state: ProductState,
    categoryId: ProductCategoryAssignment,
  ): ProductUpdateResult {
    this.changeInvariants.validateProductCategoryAssignment(categoryId);
    this.changeInvariants.validateProductIsModifiable(state);

    const next = this.productStateTransition.transitionProductState(
      state,
      buildProposedProductState(state, { categoryId }, CATEGORY_FIELDS),
    );
    return buildProductUpdateResult(state, next, CATEGORY_FIELDS);
  }
}
