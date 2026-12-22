import { ProductStateTransitionService } from '../../../product-state/services/product-state-transition/product-state-transition.interface.service.js';
import { ProductState } from '../../../product-state/types/product-state.type.js';
import { PRODUCT_DETAIL_FIELDS } from '../../constants/product-manager.constants.js';
import { ProductDetailsUpdate } from '../../types/product-details-update.type.js';
import { ProductUpdateResult } from '../../types/product-update-result.type.js';
import {
  buildProductUpdateResult,
  buildProposedProductState,
  getRequestedFields,
} from '../../utils/product-manager.utils.js';
import { ProductChangeInvariantsService } from '../product-change-invariants/product-change-invariants.interface.service.js';
import { ProductDetailsUpdateService } from './product-details-update.interface.service.js';

export class ProductDetailsUpdateServiceImpl extends ProductDetailsUpdateService {
  constructor(
    private readonly changeInvariants: ProductChangeInvariantsService,
    private readonly productStateTransition: ProductStateTransitionService,
  ) {
    super();
  }

  updateProductDetails(
    state: ProductState,
    request: ProductDetailsUpdate,
  ): ProductUpdateResult {
    this.changeInvariants.validateProductDetailsUpdate(request);
    this.changeInvariants.validateProductIsModifiable(state);

    const fields = getRequestedFields(request, PRODUCT_DETAIL_FIELDS);
    const next = this.productStateTransition.transitionProductState(
      state,
      buildProposedProductState(state, request, fields),
    );
    return buildProductUpdateResult(state, next, fields);
  }
}
