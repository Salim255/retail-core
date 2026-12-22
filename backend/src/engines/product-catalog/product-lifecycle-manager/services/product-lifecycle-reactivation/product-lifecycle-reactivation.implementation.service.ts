import { ProductState } from '../../../product-state/types/product-state.types.js';
import { ProductLifecycleChange } from '../../types/product-lifecycle-manager.types.js';
import { ProductLifecycleInvariantsService } from '../product-lifecycle-invariants/product-lifecycle-invariants.interface.service.js';
import { ProductLifecycleTransitionService } from '../product-lifecycle-transition/product-lifecycle-transition.interface.service.js';
import { ProductLifecycleReactivationService } from './product-lifecycle-reactivation.interface.service.js';

export class ProductLifecycleReactivationServiceImpl extends ProductLifecycleReactivationService {
  constructor(
    private readonly invariants: ProductLifecycleInvariantsService,
    private readonly lifecycleTransition: ProductLifecycleTransitionService,
  ) {
    super();
  }

  /** Allowed from the status -> ready for sale -> transition. */
  reactivateProduct(state: ProductState): ProductLifecycleChange {
    this.invariants.validateLifecycleAction(state, 'REACTIVATE');
    this.invariants.validateProductIsReadyForSale(state);
    return this.lifecycleTransition.performLifecycleAction(state, 'REACTIVATE');
  }
}
