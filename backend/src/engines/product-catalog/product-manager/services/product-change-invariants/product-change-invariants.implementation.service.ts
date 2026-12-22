import { ProductStateService } from '../../../product-state/services/product-state.interface.service.js';
import { ProductState } from '../../../product-state/types/product-state.types.js';
import {
  PRODUCT_DETAIL_FIELDS,
  PRODUCT_IDENTIFIER_FIELDS,
  READ_ONLY_PRODUCT_STATUSES,
} from '../../constants/product-manager.constants.js';
import { InvalidProductChangeError } from '../../errors/product-manager.errors.js';
import {
  ProductCategoryAssignment,
  ProductChangeErrorCode,
  ProductDetailsUpdate,
  ProductIdentifiersUpdate,
  ProductManagedField,
} from '../../types/product-manager.types.js';
import { getRequestedFields } from '../../utils/product-manager.utils.js';
import { ProductChangeInvariantsService } from './product-change-invariants.interface.service.js';

export class ProductChangeInvariantsServiceImpl extends ProductChangeInvariantsService {
  constructor(private readonly productState: ProductStateService) {
    super();
  }

  validateProductDetailsUpdate(request: ProductDetailsUpdate): void {
    this.assertUpdateRequest(request, PRODUCT_DETAIL_FIELDS);
  }

  validateProductIdentifiersUpdate(request: ProductIdentifiersUpdate): void {
    this.assertUpdateRequest(request, PRODUCT_IDENTIFIER_FIELDS);
  }

  validateProductCategoryAssignment(
    categoryId: ProductCategoryAssignment,
  ): void {
    if (categoryId !== null && typeof categoryId !== 'string') {
      throw new InvalidProductChangeError(
        ProductChangeErrorCode.INVALID_CATEGORY_ASSIGNMENT,
      );
    }
  }

  validateProductIsModifiable(state: ProductState): void {
    this.productState.validateProductState(state);
    if (READ_ONLY_PRODUCT_STATUSES.includes(state.status)) {
      throw new InvalidProductChangeError(
        ProductChangeErrorCode.PRODUCT_ARCHIVED,
      );
    }
  }

  /** Is an object -> has at least one allowed field to change. */
  private assertUpdateRequest<F extends ProductManagedField>(
    request: Partial<Record<F, unknown>>,
    allowedFields: readonly F[],
  ): void {
    if (typeof request !== 'object' || request === null) {
      throw new InvalidProductChangeError(
        ProductChangeErrorCode.INVALID_REQUEST,
      );
    }
    if (getRequestedFields(request, allowedFields).length === 0) {
      throw new InvalidProductChangeError(
        ProductChangeErrorCode.NO_FIELDS_TO_UPDATE,
      );
    }
  }
}
