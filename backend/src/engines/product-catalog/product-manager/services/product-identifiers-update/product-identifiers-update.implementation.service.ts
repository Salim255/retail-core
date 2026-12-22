import { ProductStateTransitionService } from '../../../product-state/services/product-state-transition/product-state-transition.interface.service.js';
import { ProductState } from '../../../product-state/types/product-state.types.js';
import { PRODUCT_IDENTIFIER_FIELDS } from '../../constants/product-manager.constants.js';
import {
  ProductIdentifiersUpdate,
  ProductUpdateResult,
} from '../../types/product-manager.types.js';
import {
  buildProductUpdateResult,
  buildProposedProductState,
  getRequestedFields,
} from '../../utils/product-manager.utils.js';
import { ProductChangeInvariantsService } from '../product-change-invariants/product-change-invariants.interface.service.js';
import { ProductIdentifiersUpdateService } from './product-identifiers-update.interface.service.js';

export class ProductIdentifiersUpdateServiceImpl extends ProductIdentifiersUpdateService {
  constructor(
    private readonly changeInvariants: ProductChangeInvariantsService,
    private readonly productStateTransition: ProductStateTransitionService,
  ) {
    super();
  }

  updateProductIdentifiers(
    state: ProductState,
    request: ProductIdentifiersUpdate,
  ): ProductUpdateResult {
    this.changeInvariants.validateProductIdentifiersUpdate(request);
    this.changeInvariants.validateProductIsModifiable(state);

    const fields = getRequestedFields(request, PRODUCT_IDENTIFIER_FIELDS);
    const next = this.productStateTransition.transitionProductState(
      state,
      buildProposedProductState(state, request, fields),
    );
    return buildProductUpdateResult(state, next, fields);
  }
}
