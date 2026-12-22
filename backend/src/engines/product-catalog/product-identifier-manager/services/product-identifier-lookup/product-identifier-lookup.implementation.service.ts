import { ProductState } from '../../../product-state/types/product-state.type.js';
import { InvalidProductIdentifierError } from '../../errors/product-identifier-manager.errors.js';
import { ProductIdentifierErrorCode } from '../../types/product-identifier-error-code.enum.js';
import { ProductIdentifierType } from '../../types/product-identifier-type.type.js';
import {
  findProductWithIdentifier,
  isProductIdentifierType,
} from '../../utils/product-identifier-manager.utils.js';
import { ProductIdentifierInvariantsService } from '../product-identifier-invariants/product-identifier-invariants.interface.service.js';
import { ProductIdentifierLookupService } from './product-identifier-lookup.interface.service.js';

export class ProductIdentifierLookupServiceImpl extends ProductIdentifierLookupService {
  constructor(private readonly invariants: ProductIdentifierInvariantsService) {
    super();
  }

  /** Collection -> identifier type -> search. */
  findProductByIdentifier(
    identifierType: ProductIdentifierType,
    value: string,
    products: readonly ProductState[],
  ): ProductState | null {
    this.invariants.validateProductCollection(products);
    if (!isProductIdentifierType(identifierType)) {
      throw new InvalidProductIdentifierError(
        ProductIdentifierErrorCode.INVALID_IDENTIFIER_TYPE,
      );
    }
    if (typeof value !== 'string') return null;
    return findProductWithIdentifier(products, identifierType, value) ?? null;
  }
}
