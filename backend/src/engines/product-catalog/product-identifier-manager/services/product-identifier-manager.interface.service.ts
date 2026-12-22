import { ProductState } from '../../product-state/types/product-state.type.js';
import { ProductIdentifierChange } from '../types/product-identifier-change.type.js';
import { ProductIdentifierType } from '../types/product-identifier-type.type.js';

/**
 * Product Identifier Manager: manages product identifiers and guarantees
 * that every product can be identified uniquely and unambiguously
 * throughout the catalog. Product State checks that an identifier is
 * individually valid; only this manager can tell whether another product
 * already uses it.
 *
 * Identifiers: productId (permanent), SKU (settled while DRAFT) and an
 * optional barcode. Each is unique across the catalog, archived products
 * included, since they keep their identifiers.
 *
 * This is the public contract. Its work is split across focused
 * sub-services, one folder each:
 * - product-identifier-invariants          catalog-wide uniqueness rules
 * - product-identifier-registration        a new product's identifiers are unused
 * - product-identifier-sku-change          change the SKU
 * - product-identifier-barcode-assignment  set or replace the barcode
 * - product-identifier-barcode-removal     remove the barcode
 * - product-identifier-lookup              find a product by an identifier
 *
 * Operations receive the products in the catalog and never modify them;
 * changes return the new immutable state with the previous and new value.
 *
 * Every operation is synchronous, deterministic and framework-independent.
 */
export abstract class ProductIdentifierManagerService {
  /** @see ProductIdentifierRegistrationService.validateNewProductIdentifiers */
  abstract validateNewProductIdentifiers(
    state: ProductState,
    products: readonly ProductState[],
  ): void;

  /** @see ProductIdentifierSkuChangeService.changeProductSku */
  abstract changeProductSku(
    state: ProductState,
    sku: string,
    products: readonly ProductState[],
  ): ProductIdentifierChange;

  /** @see ProductIdentifierBarcodeAssignmentService.assignProductBarcode */
  abstract assignProductBarcode(
    state: ProductState,
    barcode: string,
    products: readonly ProductState[],
  ): ProductIdentifierChange;

  /** @see ProductIdentifierBarcodeRemovalService.removeProductBarcode */
  abstract removeProductBarcode(state: ProductState): ProductIdentifierChange;

  /** @see ProductIdentifierLookupService.findProductByIdentifier */
  abstract findProductByIdentifier(
    identifierType: ProductIdentifierType,
    value: string,
    products: readonly ProductState[],
  ): ProductState | null;
}
