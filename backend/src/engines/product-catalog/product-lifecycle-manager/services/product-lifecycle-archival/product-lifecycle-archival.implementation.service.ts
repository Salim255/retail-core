import { ProductState } from '../../../product-state/types/product-state.types.js';
import { ProductLifecycleChange } from '../../types/product-lifecycle-manager.types.js';
import { ProductLifecycleTransitionService } from '../product-lifecycle-transition/product-lifecycle-transition.interface.service.js';
import { ProductLifecycleArchivalService } from './product-lifecycle-archival.interface.service.js';

export class ProductLifecycleArchivalServiceImpl extends ProductLifecycleArchivalService {
  constructor(
    private readonly lifecycleTransition: ProductLifecycleTransitionService,
  ) {
    super();
  }

  /** Allowed from the status -> transition. */
  archiveProduct(state: ProductState): ProductLifecycleChange {
    return this.lifecycleTransition.performLifecycleAction(state, 'ARCHIVE');
  }
}
