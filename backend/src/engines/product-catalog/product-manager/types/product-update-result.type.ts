import { ProductState } from '../../product-state/types/product-state.type.js';
import { ProductManagedField } from './product-managed-field.type.js';

/** The outcome of an update: the new state and which fields changed. */
export interface ProductUpdateResult {
  readonly state: ProductState;
  /** Requested fields whose value actually changed; empty if none did. */
  readonly changedFields: readonly ProductManagedField[];
}
