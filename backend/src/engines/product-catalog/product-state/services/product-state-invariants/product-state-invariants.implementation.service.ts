import {
  BARCODE_PATTERN,
  CURRENCY_PATTERN,
  MAX_PRODUCT_DESCRIPTION_LENGTH,
  MAX_PRODUCT_NAME_LENGTH,
  SKU_PATTERN,
} from '../../constants/product-state.constants.js';
import { InvalidProductStateError } from '../../errors/product-state.errors.js';
import { ProductState } from '../../types/product-state.type.js';
import { ProductStateErrorCode } from '../../types/product-state-error-code.enum.js';
import {
  isNonBlankString,
  isProductStatus,
  isProductUnit,
  isValidSellingPrice,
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
    if (!this.matches(state.sku, SKU_PATTERN)) {
      this.fail(ProductStateErrorCode.INVALID_SKU);
    }
    if (
      state.barcode !== null &&
      !this.matches(state.barcode, BARCODE_PATTERN)
    ) {
      this.fail(ProductStateErrorCode.INVALID_BARCODE);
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
    if (state.categoryId !== null && !isNonBlankString(state.categoryId)) {
      this.fail(ProductStateErrorCode.INVALID_CATEGORY_ID);
    }
    if (!isProductUnit(state.unitOfMeasure)) {
      this.fail(ProductStateErrorCode.INVALID_UNIT_OF_MEASURE);
    }
    if (!isValidSellingPrice(state.sellingPrice)) {
      this.fail(ProductStateErrorCode.INVALID_SELLING_PRICE);
    }
    if (!this.matches(state.currency, CURRENCY_PATTERN)) {
      this.fail(ProductStateErrorCode.INVALID_CURRENCY);
    }
    if (!isProductStatus(state.status)) {
      this.fail(ProductStateErrorCode.INVALID_STATUS);
    }
  }

  private matches(value: unknown, pattern: RegExp): boolean {
    return typeof value === 'string' && pattern.test(value);
  }

  private fail(code: ProductStateErrorCode): never {
    throw new InvalidProductStateError(code);
  }
}
