import { ProductState } from '../../../product-state/types/product-state.types.js';
import {
  ProductCategoryAssignment,
  ProductDetailsUpdate,
  ProductIdentifiersUpdate,
} from '../../types/product-manager.types.js';

/**
 * Product Change Invariants: the single place where product management
 * rules are enforced, before any product state is touched.
 *
 * Invariants:
 * - an update request is an object with at least one field to change
 * - a category assignment is a category id or null
 * - an ARCHIVED product is read-only
 *
 * Field values themselves (SKU format, name length, ...) are not checked
 * here: they are Product State invariants, enforced by its transition.
 */
export abstract class ProductChangeInvariantsService {
  /**
   * Verifies a details update request: an object with at least one of
   * name or description.
   * @throws InvalidProductChangeError naming the violated rule.
   */
  abstract validateProductDetailsUpdate(request: ProductDetailsUpdate): void;

  /**
   * Verifies an identifiers update request: an object with at least one of
   * sku or barcode.
   * @throws InvalidProductChangeError naming the violated rule.
   */
  abstract validateProductIdentifiersUpdate(
    request: ProductIdentifiersUpdate,
  ): void;

  /**
   * Verifies a category assignment is a category id (string) or null.
   * The id's own format is a Product State rule.
   * @throws InvalidProductChangeError otherwise.
   */
  abstract validateProductCategoryAssignment(
    categoryId: ProductCategoryAssignment,
  ): void;

  /**
   * Verifies that a product is valid and may still be edited.
   * @throws InvalidProductStateError if the state is invalid.
   * @throws InvalidProductChangeError if the product is archived.
   */
  abstract validateProductIsModifiable(state: ProductState): void;
}
