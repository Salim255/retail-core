import { ProductState } from '../../../product-state/types/product-state.type.js';
import { ProductLifecycleChange } from '../../types/product-lifecycle-change.type.js';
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
