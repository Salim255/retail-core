import { NewProductDefinition } from '../../product-state/types/new-product-definition.type.js';
import { ProductState } from '../../product-state/types/product-state.type.js';
import { ProductCategoryAssignment } from '../types/product-category-assignment.type.js';
import { ProductDetailsUpdate } from '../types/product-details-update.type.js';
import { ProductUpdateResult } from '../types/product-update-result.type.js';

/**
 * Product Manager: creates products and modifies their descriptive business
 * information while preserving Product State integrity. Just as the Stock
 * Manager uses Stock State, the Product Manager uses Product State: it
 * decides what changes and why; Product State guarantees the result is valid.
 *
 * This is the public contract. Its work is split across focused
 * sub-services, one folder each:
 * - product-change-invariants   request rules; archived products are read-only
 * - product-creation            new DRAFT products
 * - product-details-update      name, description
 * - product-category-assignment assign or remove the category
 *
 * Updates are partial: only fields present in the request change. Every
 * update returns the new immutable state and the fields that changed; the
 * given state is never modified.
 *
 * Not responsible for (handled by other catalog components):
 * - SKU and barcode (Product Identifier Manager, which guarantees uniqueness)
 * - status changes (activate, deactivate, archive)
 * - selling price and currency
 * - storing or listing products, generating ids
 *
 * Every operation is synchronous, deterministic and framework-independent.
 */
export abstract class ProductManagerService {
  /** @see ProductCreationService.createProduct */
  abstract createProduct(definition: NewProductDefinition): ProductState;

  /** @see ProductDetailsUpdateService.updateProductDetails */
  abstract updateProductDetails(
    state: ProductState,
    request: ProductDetailsUpdate,
  ): ProductUpdateResult;

  /** @see ProductCategoryAssignmentService.assignProductCategory */
  abstract assignProductCategory(
    state: ProductState,
    categoryId: ProductCategoryAssignment,
  ): ProductUpdateResult;
}
