import { ProductState } from '../../types/product-state.types.js';

/**
 * Product State Invariants: the single place where product state invariants
 * are enforced. Every other product state service relies on it.
 *
 * Invariants, checked in field order:
 * - the state is an object
 * - productId: non-empty, non-whitespace string
 * - sku: 1-64 uppercase letters, digits or inner hyphens
 * - barcode: null, or 8, 12, 13 or 14 digits
 * - name: non-blank, at most 200 characters, no leading/trailing spaces
 * - description: string of at most 2000 characters (may be empty)
 * - categoryId: null, or a non-empty, non-whitespace string
 * - unitOfMeasure: PIECE
 * - sellingPrice: finite, non-negative, at most 2 decimals
 * - currency: 3-letter uppercase ISO 4217 code
 * - status: DRAFT, ACTIVE, INACTIVE or ARCHIVED
 *
 * Invalid values are rejected, never trimmed, upper-cased, rounded or
 * truncated.
 */
export abstract class ProductStateInvariantsService {
  /**
   * Verifies that a product state satisfies every invariant.
   * @throws InvalidProductStateError naming the first violated invariant.
   */
  abstract validateProductState(state: ProductState): void;
}
