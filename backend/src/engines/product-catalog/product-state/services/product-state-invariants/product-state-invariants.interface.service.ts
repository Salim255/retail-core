import { ProductState } from '../../types/product-state.types.js';

/**
 * Product State Invariants: the single place where product state invariants
 * are enforced. Every other product state service relies on it.
 *
 * Invariants, checked in this order:
 * - the state is an object
 * - product id is a non-empty, non-whitespace string
 * - SKU is 1-64 uppercase letters, digits or inner hyphens
 * - name is non-blank, at most 200 characters, with no leading or
 *   trailing spaces
 * - description is a string of at most 2000 characters (may be empty)
 * - status is DRAFT, ACTIVE or DISCONTINUED
 *
 * Invalid values are rejected, never trimmed, upper-cased or truncated.
 */
export abstract class ProductStateInvariantsService {
  /**
   * Verifies that a product state satisfies every invariant.
   * @throws InvalidProductStateError naming the first violated invariant.
   */
  abstract validateProductState(state: ProductState): void;
}
