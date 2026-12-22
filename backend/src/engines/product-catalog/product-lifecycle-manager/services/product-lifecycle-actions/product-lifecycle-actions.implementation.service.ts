import { ProductStateService } from '../../../product-state/services/product-state.interface.service.js';
import { ProductState } from '../../../product-state/types/product-state.types.js';
import { PRODUCT_LIFECYCLE_ACTIONS } from '../../constants/product-lifecycle-manager.constants.js';
import { ProductLifecycleAction } from '../../types/product-lifecycle-manager.types.js';
import {
  isLifecycleActionAllowedFrom,
  isLifecycleActionGoingOnSale,
  isProductReadyForSale,
} from '../../utils/product-lifecycle-manager.utils.js';
import { ProductLifecycleActionsService } from './product-lifecycle-actions.interface.service.js';

export class ProductLifecycleActionsServiceImpl extends ProductLifecycleActionsService {
  constructor(private readonly productState: ProductStateService) {
    super();
  }

  getAvailableLifecycleActions(
    state: ProductState,
  ): readonly ProductLifecycleAction[] {
    this.productState.validateProductState(state);

    return Object.freeze(
      PRODUCT_LIFECYCLE_ACTIONS.filter(
        (action) =>
          isLifecycleActionAllowedFrom(state, action) &&
          (!isLifecycleActionGoingOnSale(action) ||
            isProductReadyForSale(state)),
      ),
    );
  }
}
