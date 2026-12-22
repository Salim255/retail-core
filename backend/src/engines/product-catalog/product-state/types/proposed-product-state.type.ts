import { ProductState } from './product-state.type.js';

/** A complete proposed product state, minus the immutable productId. */
export type ProposedProductState = Omit<ProductState, 'productId'>;
