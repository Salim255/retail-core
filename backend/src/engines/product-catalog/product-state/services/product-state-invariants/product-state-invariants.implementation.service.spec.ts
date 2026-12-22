import { InvalidProductStateError } from '../../errors/product-state.errors.js';
import {
  ProductState,
  ProductStateErrorCode,
  ProductStatus,
} from '../../types/product-state.types.js';
import { ProductStateInvariantsServiceImpl } from './product-state-invariants.implementation.service.js';

describe('ProductStateInvariantsServiceImpl', () => {
  const invariants = new ProductStateInvariantsServiceImpl();
  const valid: ProductState = {
    productId: 'PRODUCT-1',
    sku: 'LAPTOP-15-PRO',
    name: 'Laptop 15 Pro',
    description: 'A 15-inch laptop',
    status: ProductStatus.ACTIVE,
  };
  const validate = (state: unknown) => () =>
    invariants.validateProductState(state as ProductState);
  const errorWith = (code: ProductStateErrorCode) =>
    expect.objectContaining({ name: InvalidProductStateError.name, code });

  it('accepts a valid state', () => {
    expect(validate(valid)).not.toThrow();
  });

  it('accepts an empty description and boundary lengths', () => {
    expect(
      validate({
        ...valid,
        description: '',
        sku: 'A'.repeat(64),
        name: 'N'.repeat(200),
      }),
    ).not.toThrow();
    expect(validate({ ...valid, description: 'D'.repeat(2000) })).not.toThrow();
  });

  it.each([null, undefined, 'product', 1])('rejects non-object %j', (state) => {
    expect(validate(state)).toThrow(
      errorWith(ProductStateErrorCode.INVALID_PRODUCT_STATE),
    );
  });

  it.each(['', '   ', undefined, 1])('rejects product id %j', (productId) => {
    expect(validate({ ...valid, productId })).toThrow(
      errorWith(ProductStateErrorCode.INVALID_PRODUCT_ID),
    );
  });

  it.each([
    ['lowercase', 'laptop-15'],
    ['spaces', 'LAPTOP 15'],
    ['a leading hyphen', '-LAPTOP'],
    ['a trailing hyphen', 'LAPTOP-'],
    ['other symbols', 'LAPTOP_15'],
    ['empty', ''],
    ['too long', 'A'.repeat(65)],
    ['a non-string', 15],
  ])('rejects a SKU with %s', (_, sku) => {
    expect(validate({ ...valid, sku })).toThrow(
      errorWith(ProductStateErrorCode.INVALID_SKU),
    );
  });

  it.each([
    ['blank', '  '],
    ['leading spaces', ' Laptop'],
    ['trailing spaces', 'Laptop '],
    ['too long', 'N'.repeat(201)],
    ['a non-string', 42],
  ])('rejects a name that is %s', (_, name) => {
    expect(validate({ ...valid, name })).toThrow(
      errorWith(ProductStateErrorCode.INVALID_NAME),
    );
  });

  it.each([
    ['too long', 'D'.repeat(2001)],
    ['missing', undefined],
    ['a non-string', 7],
  ])('rejects a description that is %s', (_, description) => {
    expect(validate({ ...valid, description })).toThrow(
      errorWith(ProductStateErrorCode.INVALID_DESCRIPTION),
    );
  });

  it.each(['active', 'ARCHIVED', undefined])('rejects status %j', (status) => {
    expect(validate({ ...valid, status })).toThrow(
      errorWith(ProductStateErrorCode.INVALID_STATUS),
    );
  });

  it('checks the product id before the SKU', () => {
    expect(validate({ ...valid, productId: '', sku: 'bad' })).toThrow(
      errorWith(ProductStateErrorCode.INVALID_PRODUCT_ID),
    );
  });
});
