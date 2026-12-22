import { InvalidProductStateError } from '../../errors/product-state.errors.js';
import { ProductState } from '../../types/product-state.type.js';
import { ProductStateErrorCode } from '../../types/product-state-error-code.enum.js';
import { ProductStateInvariantsServiceImpl } from './product-state-invariants.implementation.service.js';

describe('ProductStateInvariantsServiceImpl', () => {
  const invariants = new ProductStateInvariantsServiceImpl();
  const valid: ProductState = {
    productId: 'PRODUCT-1',
    sku: 'LAPTOP-15-PRO',
    barcode: '4006381333931',
    name: 'Laptop 15 Pro',
    description: 'A 15-inch laptop',
    categoryId: 'LAPTOPS',
    unitOfMeasure: 'PIECE',
    sellingPrice: 1299.99,
    currency: 'EUR',
    status: 'ACTIVE',
  };
  const validate = (state: unknown) => () =>
    invariants.validateProductState(state as ProductState);
  const errorWith = (code: ProductStateErrorCode) =>
    expect.objectContaining({ name: InvalidProductStateError.name, code });

  it('accepts a valid state', () => {
    expect(validate(valid)).not.toThrow();
  });

  it('accepts the optional values and boundaries', () => {
    expect(
      validate({
        ...valid,
        barcode: null,
        categoryId: null,
        description: '',
        sellingPrice: 0,
        sku: 'A'.repeat(64),
        name: 'N'.repeat(200),
      }),
    ).not.toThrow();
    expect(validate({ ...valid, description: 'D'.repeat(2000) })).not.toThrow();
  });

  it.each(['12345678', '123456789012', '1234567890123', '12345678901234'])(
    'accepts barcode %s',
    (barcode) => {
      expect(validate({ ...valid, barcode })).not.toThrow();
    },
  );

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
    ['too short', '1234567'],
    ['10 digits', '1234567890'],
    ['too long', '123456789012345'],
    ['letters', 'ABC45678'],
    ['spaces', '1234 5678'],
    ['empty', ''],
    ['undefined', undefined],
    ['a number', 12345678],
  ])('rejects a barcode that is %s', (_, barcode) => {
    expect(validate({ ...valid, barcode })).toThrow(
      errorWith(ProductStateErrorCode.INVALID_BARCODE),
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

  it.each(['', '   ', undefined, 3])('rejects category id %j', (categoryId) => {
    expect(validate({ ...valid, categoryId })).toThrow(
      errorWith(ProductStateErrorCode.INVALID_CATEGORY_ID),
    );
  });

  it.each(['KG', 'piece', undefined])('rejects unit %j', (unitOfMeasure) => {
    expect(validate({ ...valid, unitOfMeasure })).toThrow(
      errorWith(ProductStateErrorCode.INVALID_UNIT_OF_MEASURE),
    );
  });

  it.each([
    ['negative', -0.01],
    ['3 decimals', 9.999],
    ['NaN', Number.NaN],
    ['infinite', Number.POSITIVE_INFINITY],
    ['a string', '9.99'],
    ['missing', undefined],
  ])('rejects a selling price that is %s', (_, sellingPrice) => {
    expect(validate({ ...valid, sellingPrice })).toThrow(
      errorWith(ProductStateErrorCode.INVALID_SELLING_PRICE),
    );
  });

  it.each(['eur', 'EU', 'EURO', '', undefined])(
    'rejects currency %j',
    (currency) => {
      expect(validate({ ...valid, currency })).toThrow(
        errorWith(ProductStateErrorCode.INVALID_CURRENCY),
      );
    },
  );

  it.each(['active', 'DISCONTINUED', undefined])(
    'rejects status %j',
    (status) => {
      expect(validate({ ...valid, status })).toThrow(
        errorWith(ProductStateErrorCode.INVALID_STATUS),
      );
    },
  );

  it('checks fields in order: product id before SKU before price', () => {
    expect(
      validate({ ...valid, productId: '', sku: 'bad', sellingPrice: -1 }),
    ).toThrow(errorWith(ProductStateErrorCode.INVALID_PRODUCT_ID));
    expect(validate({ ...valid, sku: 'bad', sellingPrice: -1 })).toThrow(
      errorWith(ProductStateErrorCode.INVALID_SKU),
    );
  });
});
