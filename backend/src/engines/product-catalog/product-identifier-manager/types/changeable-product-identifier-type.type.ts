import { ProductIdentifierType } from './product-identifier-type.type.js';

/** The identifiers that can change after creation. */
export type ChangeableProductIdentifierType = Exclude<
  ProductIdentifierType,
  'PRODUCT_ID'
>;
