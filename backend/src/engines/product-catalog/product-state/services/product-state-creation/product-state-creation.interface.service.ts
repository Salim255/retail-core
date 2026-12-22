import {
  NewProductDefinition,
  ProductState,
} from '../../types/product-state.types.js';

/**
 * Product State Creation: the only way to define a new product. Every new
 * product starts as DRAFT, so it cannot be stocked, sold or purchased until
 * it is activated. Returned states are validated, frozen and built from
 * known fields only.
 */
export abstract class ProductStateCreationService {
  /**
   * Creates a new validated, immutable DRAFT product state.
   * Description defaults to an empty string.
   * @throws InvalidProductStateError if the definition is invalid.
   */
  abstract createProductState(definition: NewProductDefinition): ProductState;
}
