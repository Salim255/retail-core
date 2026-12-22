import { ProductState } from '../../../product-state/types/product-state.types.js';
import { ProductIdentifierType } from '../../types/product-identifier-manager.types.js';

/**
 * Product Identifier Lookup: finds the one product an identifier refers
 * to, e.g. a barcode scanned at checkout or a SKU typed in the warehouse.
 * Because identifiers are unique, the answer is never ambiguous.
 */
export abstract class ProductIdentifierLookupService {
  /**
   * The product with this identifier, or null if none has it. Archived
   * products are found too, since they keep their identifiers.
   * @throws InvalidProductIdentifierError if the products are not a list
   *   or the identifier type is unknown.
   */
  abstract findProductByIdentifier(
    identifierType: ProductIdentifierType,
    value: string,
    products: readonly ProductState[],
  ): ProductState | null;
}
