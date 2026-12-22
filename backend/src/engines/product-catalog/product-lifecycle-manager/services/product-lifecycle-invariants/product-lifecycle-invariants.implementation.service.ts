import { ProductStateService } from '../../../product-state/services/product-state.interface.service.js';
import { ProductState } from '../../../product-state/types/product-state.type.js';
import { InvalidProductLifecycleError } from '../../errors/product-lifecycle-manager.errors.js';
import { ProductLifecycleAction } from '../../types/product-lifecycle-action.type.js';
import { ProductLifecycleErrorCode } from '../../types/product-lifecycle-error-code.enum.js';
import {
  isLifecycleActionAllowedFrom,
  isProductReadyForSale,
} from '../../utils/product-lifecycle-manager.utils.js';
import { ProductLifecycleInvariantsService } from './product-lifecycle-invariants.interface.service.js';

export class ProductLifecycleInvariantsServiceImpl extends ProductLifecycleInvariantsService {
  constructor(private readonly productState: ProductStateService) {
    super();
  }

  validateLifecycleAction(
    state: ProductState,
    action: ProductLifecycleAction,
  ): void {
    this.productState.validateProductState(state);
    if (!isLifecycleActionAllowedFrom(state, action)) {
      throw new InvalidProductLifecycleError(
        ProductLifecycleErrorCode.LIFECYCLE_ACTION_NOT_ALLOWED,
      );
    }
  }

  validateProductIsReadyForSale(state: ProductState): void {
    if (!isProductReadyForSale(state)) {
      throw new InvalidProductLifecycleError(
        ProductLifecycleErrorCode.SELLING_PRICE_REQUIRED,
      );
    }
  }
}
