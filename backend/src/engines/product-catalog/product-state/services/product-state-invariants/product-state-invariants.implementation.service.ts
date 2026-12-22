import {
  MAX_PRODUCT_DESCRIPTION_LENGTH,
  MAX_PRODUCT_NAME_LENGTH,
  SKU_PATTERN,
} from '../../constants/product-state.constants.js';
import { InvalidProductStateError } from '../../errors/product-state.errors.js';
import {
  ProductState,
  ProductStateErrorCode,
} from '../../types/product-state.types.js';
import {
  isNonBlankString,
  isProductStatus,
} from '../../utils/product-state.utils.js';
import { ProductStateInvariantsService } from './product-state-invariants.interface.service.js';

export class ProductStateInvariantsServiceImpl extends ProductStateInvariantsService {
  validateProductState(state: ProductState): void {
    if (typeof state !== 'object' || state === null) {
      this.fail(ProductStateErrorCode.INVALID_PRODUCT_STATE);
    }
    if (!isNonBlankString(state.productId)) {
      this.fail(ProductStateErrorCode.INVALID_PRODUCT_ID);
    }
    if (typeof state.sku !== 'string' || !SKU_PATTERN.test(state.sku)) {
      this.fail(ProductStateErrorCode.INVALID_SKU);
    }
    if (
      !isNonBlankString(state.name) ||
      state.name !== state.name.trim() ||
      state.name.length > MAX_PRODUCT_NAME_LENGTH
    ) {
      this.fail(ProductStateErrorCode.INVALID_NAME);
    }
    if (
      typeof state.description !== 'string' ||
      state.description.length > MAX_PRODUCT_DESCRIPTION_LENGTH
    ) {
      this.fail(ProductStateErrorCode.INVALID_DESCRIPTION);
    }
    if (!isProductStatus(state.status)) {
      this.fail(ProductStateErrorCode.INVALID_STATUS);
    }
  }

  private fail(code: ProductStateErrorCode): never {
    throw new InvalidProductStateError(code);
  }
}
