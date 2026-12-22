import { NewProductDefinition } from '../../types/new-product-definition.type.js';
import { ProductState } from '../../types/product-state.type.js';

/**
 * Product State Creation: the only way to define a new product. Every new
 * product starts as DRAFT, so it cannot be stocked, sold or purchased until
 * it is activated. Returned states are validated, frozen and built from
 * known fields only.
 */
export abstract class ProductStateCreationService {
  /**
   * Creates a new validated, immutable DRAFT product state.
   * Defaults: barcode null, description '', categoryId null,
   * unitOfMeasure PIECE.
   * @throws InvalidProductStateError if the definition is invalid.
   */
  abstract createProductState(definition: NewProductDefinition): ProductState;
}
