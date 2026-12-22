import { ProductDetailsUpdate } from './product-details-update.type.js';

/** A product field the Product Manager may change. */
export type ProductManagedField = keyof ProductDetailsUpdate | 'categoryId';
