import { ProductStateService } from '../../../product-state/services/product-state.interface.service.js';
import { ProductState } from '../../../product-state/types/product-state.type.js';
import { IDENTIFIER_LOCKED_PRODUCT_STATUSES } from '../../constants/product-identifier-manager.constants.js';
import { InvalidProductIdentifierError } from '../../errors/product-identifier-manager.errors.js';
import { ProductIdentifierErrorCode } from '../../types/product-identifier-error-code.enum.js';
import {
  findProductWithIdentifier,
  isIdentifierUsedByAnotherProduct,
} from '../../utils/product-identifier-manager.utils.js';
import { ProductIdentifierInvariantsService } from './product-identifier-invariants.interface.service.js';

export class ProductIdentifierInvariantsServiceImpl extends ProductIdentifierInvariantsService {
  constructor(private readonly productState: ProductStateService) {
    super();
  }

  validateProductCollection(products: readonly ProductState[]): void {
    if (!Array.isArray(products)) {
      this.reject(ProductIdentifierErrorCode.INVALID_PRODUCT_COLLECTION);
    }
  }

  validateProductIsRegistered(
    state: ProductState,
    products: readonly ProductState[],
  ): void {
    this.validateProductCollection(products);
    this.productState.validateProductState(state);
    if (!findProductWithIdentifier(products, 'PRODUCT_ID', state.productId)) {
      this.reject(ProductIdentifierErrorCode.PRODUCT_NOT_REGISTERED);
    }
  }

  validateIdentifiersAreModifiable(state: ProductState): void {
    if (IDENTIFIER_LOCKED_PRODUCT_STATUSES.includes(state.status)) {
      this.reject(ProductIdentifierErrorCode.PRODUCT_ARCHIVED);
    }
  }

  validateProductIdIsUnique(
    state: ProductState,
    products: readonly ProductState[],
  ): void {
    if (findProductWithIdentifier(products, 'PRODUCT_ID', state.productId)) {
      this.reject(ProductIdentifierErrorCode.PRODUCT_ID_ALREADY_IN_USE);
    }
  }

  validateSkuIsUnique(
    state: ProductState,
    products: readonly ProductState[],
  ): void {
    if (isIdentifierUsedByAnotherProduct(state, 'SKU', products)) {
      this.reject(ProductIdentifierErrorCode.SKU_ALREADY_IN_USE);
    }
  }

  validateBarcodeIsUnique(
    state: ProductState,
    products: readonly ProductState[],
  ): void {
    if (isIdentifierUsedByAnotherProduct(state, 'BARCODE', products)) {
      this.reject(ProductIdentifierErrorCode.BARCODE_ALREADY_IN_USE);
    }
  }

  private reject(code: ProductIdentifierErrorCode): never {
    throw new InvalidProductIdentifierError(code);
  }
}
