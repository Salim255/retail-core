import { ProductState } from '../../product-state/types/product-state.type.js';
import { ChangeableProductIdentifierType } from './changeable-product-identifier-type.type.js';

/** The outcome of an identifier change. */
export interface ProductIdentifierChange {
  readonly state: ProductState;
  readonly identifierType: ChangeableProductIdentifierType;
  readonly previousValue: string | null;
  readonly newValue: string | null;
}
