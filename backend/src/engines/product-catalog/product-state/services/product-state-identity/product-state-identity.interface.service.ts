import { ProductIdentity } from '../../types/product-identity.type.js';
import { ProductState } from '../../types/product-state.type.js';

/**
 * Product State Identity: answers "which product is this?" with the part of
 * a product that never changes. That is the product id alone: it is fixed at
 * creation and preserved by every transition, while the SKU may still
 * change during DRAFT.
 */
export abstract class ProductStateIdentityService {
  /**
   * Returns the permanent identity of a product, frozen.
   * @throws InvalidProductStateError if the state is invalid.
   */
  abstract getProductIdentity(state: ProductState): ProductIdentity;
}
