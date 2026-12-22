import { ProductState } from '../../product-state/types/product-state.type.js';
import {
  PRODUCT_IDENTIFIER_FIELDS,
  PRODUCT_IDENTIFIER_TYPES,
} from '../constants/product-identifier-manager.constants.js';
import { ChangeableProductIdentifierType } from '../types/changeable-product-identifier-type.type.js';
import { ProductIdentifierChange } from '../types/product-identifier-change.type.js';
import { ProductIdentifierType } from '../types/product-identifier-type.type.js';

export function isProductIdentifierType(
  value: unknown,
): value is ProductIdentifierType {
  return (PRODUCT_IDENTIFIER_TYPES as readonly unknown[]).includes(value);
}

/** The product holding the identifier value, if any. */
export function findProductWithIdentifier(
  products: readonly ProductState[],
  identifierType: ProductIdentifierType,
  value: string,
): ProductState | undefined {
  const field = PRODUCT_IDENTIFIER_FIELDS[identifierType];
  return products.find((product) => product[field] === value);
}

/**
 * True if a product other than `product` already uses its identifier of
 * the given type. A missing (null) barcode is never in use. Archived
 * products keep their identifiers, so they still count.
 */
export function isIdentifierUsedByAnotherProduct(
  product: ProductState,
  identifierType: ProductIdentifierType,
  products: readonly ProductState[],
): boolean {
  const value = product[PRODUCT_IDENTIFIER_FIELDS[identifierType]];
  if (value === null) return false;
  const holder = findProductWithIdentifier(
    products.filter((other) => other.productId !== product.productId),
    identifierType,
    value as string,
  );
  return holder !== undefined;
}

/** Builds the frozen result of an identifier change. */
export function buildProductIdentifierChange(
  before: ProductState,
  after: ProductState,
  identifierType: ChangeableProductIdentifierType,
): ProductIdentifierChange {
  const field = PRODUCT_IDENTIFIER_FIELDS[identifierType] as 'sku' | 'barcode';
  return Object.freeze({
    state: after,
    identifierType,
    previousValue: before[field],
    newValue: after[field],
  });
}
