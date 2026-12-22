import { ProductState } from '../../../product-state/types/product-state.types.js';
import {
  ProductCategoryAssignment,
  ProductUpdateResult,
} from '../../types/product-manager.types.js';

/**
 * Product Category Assignment: associates a product with a category, or
 * removes its current category. Only the category changes; every other
 * field stays as it is.
 */
export abstract class ProductCategoryAssignmentService {
  /**
   * Assigns the given category to the product, or removes its category
   * when `categoryId` is null.
   * @returns the new immutable state and ['categoryId'] if the category
   *   changed, [] if it was already the same; the given state is never
   *   modified.
   * @throws InvalidProductChangeError if the assignment is not a string or
   *   null, or the product is archived.
   * @throws InvalidProductStateError if the state or the category id is
   *   invalid.
   */
  abstract assignProductCategory(
    state: ProductState,
    categoryId: ProductCategoryAssignment,
  ): ProductUpdateResult;
}
