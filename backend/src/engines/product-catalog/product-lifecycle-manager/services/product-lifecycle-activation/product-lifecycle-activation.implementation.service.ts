import { ProductState } from '../../../product-state/types/product-state.types.js';
import { ProductLifecycleChange } from '../../types/product-lifecycle-manager.types.js';
import { ProductLifecycleInvariantsService } from '../product-lifecycle-invariants/product-lifecycle-invariants.interface.service.js';
import { ProductLifecycleTransitionService } from '../product-lifecycle-transition/product-lifecycle-transition.interface.service.js';
import { ProductLifecycleActivationService } from './product-lifecycle-activation.interface.service.js';

export class ProductLifecycleActivationServiceImpl extends ProductLifecycleActivationService {
  constructor(
    private readonly invariants: ProductLifecycleInvariantsService,
    private readonly lifecycleTransition: ProductLifecycleTransitionService,
  ) {
    super();
  }

  /** Allowed from the status -> ready for sale -> transition. */
  activateProduct(state: ProductState): ProductLifecycleChange {
    this.invariants.validateLifecycleAction(state, 'ACTIVATE');
    this.invariants.validateProductIsReadyForSale(state);
    return this.lifecycleTransition.performLifecycleAction(state, 'ACTIVATE');
  }
}
