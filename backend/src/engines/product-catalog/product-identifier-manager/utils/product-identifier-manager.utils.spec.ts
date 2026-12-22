import { ProductState } from '../../product-state/types/product-state.types.js';
import {
  buildProductIdentifierChange,
  findProductWithIdentifier,
  isIdentifierUsedByAnotherProduct,
  isProductIdentifierType,
} from './product-identifier-manager.utils.js';

describe('product identifier manager utils', () => {
  const product = (productId: string, sku: string, barcode: string | null) =>
    ({ productId, sku, barcode }) as ProductState;
  const phone = product('PRODUCT-2', 'PHONE-X', '5901234123457');
  const mouse = product('PRODUCT-3', 'MOUSE-01', null);
  const products = [phone, mouse];

  it.each([
    ['SKU', true],
    ['BARCODE', true],
    ['PRODUCT_ID', true],
    ['NAME', false],
  ])('isProductIdentifierType(%s) -> %s', (value, expected) => {
    expect(isProductIdentifierType(value)).toBe(expected);
  });

  it('finds a product by any identifier', () => {
    expect(
      findProductWithIdentifier(products, 'BARCODE', '5901234123457'),
    ).toBe(phone);
    expect(findProductWithIdentifier(products, 'SKU', 'NONE')).toBeUndefined();
  });

  it('detects identifiers used by another product only', () => {
    expect(
      isIdentifierUsedByAnotherProduct(
        product('PRODUCT-9', 'PHONE-X', null),
        'SKU',
        products,
      ),
    ).toBe(true);
    expect(isIdentifierUsedByAnotherProduct(phone, 'SKU', products)).toBe(
      false,
    );
    expect(
      isIdentifierUsedByAnotherProduct(
        product('PRODUCT-9', 'NEW', null),
        'BARCODE',
        products,
      ),
    ).toBe(false);
  });

  it('builds a frozen change', () => {
    const after = { ...phone, barcode: null };
    const change = buildProductIdentifierChange(phone, after, 'BARCODE');
    expect(change).toEqual({
      state: after,
      identifierType: 'BARCODE',
      previousValue: '5901234123457',
      newValue: null,
    });
    expect(Object.isFrozen(change)).toBe(true);
  });
});
