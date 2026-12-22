import { NewProductDefinition } from '../../../product-state/types/new-product-definition.type.js';
import { ProductState } from '../../../product-state/types/product-state.type.js';

/**
 * Product Creation: introduces a new product into the catalog. The product
 * starts as DRAFT, so it cannot be stocked, sold or purchased yet.
 */
export abstract class ProductCreationService {
  /**
   * Creates a new validated, immutable DRAFT product.
   * @throws InvalidProductStateError if the definition is invalid.
   */
  abstract createProduct(definition: NewProductDefinition): ProductState;
}
