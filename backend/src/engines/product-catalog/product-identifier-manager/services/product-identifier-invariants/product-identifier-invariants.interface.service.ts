import { ProductState } from '../../../product-state/types/product-state.types.js';

/**
 * Product Identifier Invariants: the single place where catalog-wide
 * identifier rules are enforced. Product State already checks that each
 * identifier is individually valid (format, DRAFT-only SKU changes); these
 * rules look across the whole catalog.
 *
 * Invariants:
 * - product ids, SKUs and barcodes are each unique in the catalog
 * - archived products keep their identifiers, so they stay reserved
 * - the identifiers of an ARCHIVED product cannot change
 * - identifiers change only on products registered in the catalog
 *
 * Every method throws InvalidProductIdentifierError naming the violated
 * rule, except where noted.
 */
export abstract class ProductIdentifierInvariantsService {
  /** Verifies the existing products are given as a list. */
  abstract validateProductCollection(products: readonly ProductState[]): void;

  /**
   * Collection -> valid product state -> the product is in the catalog.
   * @throws InvalidProductStateError if the state is invalid.
   */
  abstract validateProductIsRegistered(
    state: ProductState,
    products: readonly ProductState[],
  ): void;

  /** Verifies the product is not ARCHIVED. */
  abstract validateIdentifiersAreModifiable(state: ProductState): void;

  /** Verifies no product in the catalog uses the product's id. */
  abstract validateProductIdIsUnique(
    state: ProductState,
    products: readonly ProductState[],
  ): void;

  /** Verifies no other product uses the product's SKU. */
  abstract validateSkuIsUnique(
    state: ProductState,
    products: readonly ProductState[],
  ): void;

  /** Verifies no other product uses the product's barcode, if it has one. */
  abstract validateBarcodeIsUnique(
    state: ProductState,
    products: readonly ProductState[],
  ): void;
}
