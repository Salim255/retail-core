import { ProductState } from '../../../product-state/types/product-state.type.js';
import { ProductLifecycleChange } from '../../types/product-lifecycle-change.type.js';
import { ProductLifecycleTransitionService } from '../product-lifecycle-transition/product-lifecycle-transition.interface.service.js';
import { ProductLifecycleDeactivationService } from './product-lifecycle-deactivation.interface.service.js';

export class ProductLifecycleDeactivationServiceImpl extends ProductLifecycleDeactivationService {
  constructor(
    private readonly lifecycleTransition: ProductLifecycleTransitionService,
  ) {
    super();
  }

  /** Allowed from the status -> transition. */
  deactivateProduct(state: ProductState): ProductLifecycleChange {
    return this.lifecycleTransition.performLifecycleAction(state, 'DEACTIVATE');
  }
}
