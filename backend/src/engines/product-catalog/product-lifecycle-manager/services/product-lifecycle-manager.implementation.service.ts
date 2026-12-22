import { ProductState } from '../../product-state/types/product-state.type.js';
import { ProductLifecycleAction } from '../types/product-lifecycle-action.type.js';
import { ProductLifecycleChange } from '../types/product-lifecycle-change.type.js';
import { ProductLifecycleActionsService } from './product-lifecycle-actions/product-lifecycle-actions.interface.service.js';
import { ProductLifecycleActivationService } from './product-lifecycle-activation/product-lifecycle-activation.interface.service.js';
import { ProductLifecycleDeactivationService } from './product-lifecycle-deactivation/product-lifecycle-deactivation.interface.service.js';
import { ProductLifecycleManagerService } from './product-lifecycle-manager.interface.service.js';
import { ProductLifecycleReactivationService } from './product-lifecycle-reactivation/product-lifecycle-reactivation.interface.service.js';
import { ProductLifecycleArchivalService } from './product-lifecycle-archival/product-lifecycle-archival.interface.service.js';

/** Public entry point: delegates each operation to its sub-service. */
export class ProductLifecycleManagerServiceImpl extends ProductLifecycleManagerService {
  constructor(
    private readonly activation: ProductLifecycleActivationService,
    private readonly deactivation: ProductLifecycleDeactivationService,
    private readonly reactivation: ProductLifecycleReactivationService,
    private readonly archival: ProductLifecycleArchivalService,
    private readonly lifecycleActions: ProductLifecycleActionsService,
  ) {
    super();
  }

  activateProduct(state: ProductState): ProductLifecycleChange {
    return this.activation.activateProduct(state);
  }

  deactivateProduct(state: ProductState): ProductLifecycleChange {
    return this.deactivation.deactivateProduct(state);
  }

  reactivateProduct(state: ProductState): ProductLifecycleChange {
    return this.reactivation.reactivateProduct(state);
  }

  archiveProduct(state: ProductState): ProductLifecycleChange {
    return this.archival.archiveProduct(state);
  }

  getAvailableLifecycleActions(
    state: ProductState,
  ): readonly ProductLifecycleAction[] {
    return this.lifecycleActions.getAvailableLifecycleActions(state);
  }
}
