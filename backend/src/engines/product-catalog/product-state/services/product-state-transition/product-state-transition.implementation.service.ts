import {
  ALLOWED_PRODUCT_STATUS_TRANSITIONS,
  SKU_EDITABLE_STATUSES,
} from '../../constants/product-state.constants.js';
import { InvalidProductStateError } from '../../errors/product-state.errors.js';
import { ProductState } from '../../types/product-state.type.js';
import { ProductStateErrorCode } from '../../types/product-state-error-code.enum.js';
import { ProposedProductState } from '../../types/proposed-product-state.type.js';
import { ProductStateInvariantsService } from '../product-state-invariants/product-state-invariants.interface.service.js';
import { ProductStateTransitionService } from './product-state-transition.interface.service.js';

export class ProductStateTransitionServiceImpl extends ProductStateTransitionService {
  constructor(private readonly invariants: ProductStateInvariantsService) {
    super();
  }

  transitionProductState(
    current: ProductState,
    proposed: ProposedProductState,
  ): ProductState {
    this.invariants.validateProductState(current);
    const next: ProductState = {
      productId: current.productId,
      sku: proposed?.sku,
      barcode: proposed?.barcode,
      name: proposed?.name,
      description: proposed?.description,
      categoryId: proposed?.categoryId,
      unitOfMeasure: proposed?.unitOfMeasure,
      sellingPrice: proposed?.sellingPrice,
      currency: proposed?.currency,
      status: proposed?.status,
    };
    this.invariants.validateProductState(next);

    if (
      next.status !== current.status &&
      !ALLOWED_PRODUCT_STATUS_TRANSITIONS[current.status].includes(next.status)
    ) {
      throw new InvalidProductStateError(
        ProductStateErrorCode.STATUS_TRANSITION_NOT_ALLOWED,
      );
    }
    if (
      next.sku !== current.sku &&
      !SKU_EDITABLE_STATUSES.includes(current.status)
    ) {
      throw new InvalidProductStateError(
        ProductStateErrorCode.SKU_CHANGE_NOT_ALLOWED,
      );
    }
    return Object.freeze(next);
  }
}
