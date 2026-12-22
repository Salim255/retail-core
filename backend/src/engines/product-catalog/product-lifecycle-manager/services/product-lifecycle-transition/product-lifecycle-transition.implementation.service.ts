import { ProductStateTransitionService } from '../../../product-state/services/product-state-transition/product-state-transition.interface.service.js';
import { ProductState } from '../../../product-state/types/product-state.types.js';
import { PRODUCT_LIFECYCLE_RULES } from '../../constants/product-lifecycle-manager.constants.js';
import {
  ProductLifecycleAction,
  ProductLifecycleChange,
} from '../../types/product-lifecycle-manager.types.js';
import { buildProductLifecycleChange } from '../../utils/product-lifecycle-manager.utils.js';
import { ProductLifecycleInvariantsService } from '../product-lifecycle-invariants/product-lifecycle-invariants.interface.service.js';
import { ProductLifecycleTransitionService } from './product-lifecycle-transition.interface.service.js';

export class ProductLifecycleTransitionServiceImpl extends ProductLifecycleTransitionService {
  constructor(
    private readonly invariants: ProductLifecycleInvariantsService,
    private readonly productStateTransition: ProductStateTransitionService,
  ) {
    super();
  }

  performLifecycleAction(
    state: ProductState,
    action: ProductLifecycleAction,
  ): ProductLifecycleChange {
    this.invariants.validateLifecycleAction(state, action);

    const { productId: _productId, ...proposal } = state;
    const next = this.productStateTransition.transitionProductState(state, {
      ...proposal,
      status: PRODUCT_LIFECYCLE_RULES[action].to,
    });
    return buildProductLifecycleChange(state, next, action);
  }
}
