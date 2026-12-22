import { ProductState } from '../../../product-state/types/product-state.types.js';
import { ProductLifecycleChange } from '../../types/product-lifecycle-manager.types.js';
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
