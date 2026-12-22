import { InvalidProductStateError } from '../../errors/product-state.errors.js';
import { NewProductDefinition } from '../../types/new-product-definition.type.js';
import { ProductStatus } from '../../types/product-status.type.js';
import { ProductStateInvariantsServiceImpl } from '../product-state-invariants/product-state-invariants.implementation.service.js';
import { ProductStateCreationServiceImpl } from './product-state-creation.implementation.service.js';

describe('ProductStateCreationServiceImpl', () => {
  const creation = new ProductStateCreationServiceImpl(
    new ProductStateInvariantsServiceImpl(),
  );
  const minimal: NewProductDefinition = {
    productId: 'PRODUCT-1',
    sku: 'LAPTOP-15-PRO',
    name: 'Laptop 15 Pro',
    sellingPrice: 1299.99,
    currency: 'EUR',
  };
  const full: NewProductDefinition = {
    ...minimal,
    barcode: '4006381333931',
    description: 'A 15-inch laptop',
    categoryId: 'LAPTOPS',
    unitOfMeasure: 'PIECE',
  };

  it('creates a DRAFT product with every field', () => {
    expect(creation.createProductState(full)).toEqual({
      ...full,
      status: 'DRAFT',
    });
  });

  it('applies defaults for the optional fields', () => {
    expect(creation.createProductState(minimal)).toEqual({
      ...minimal,
      barcode: null,
      description: '',
      categoryId: null,
      unitOfMeasure: 'PIECE',
      status: 'DRAFT',
    });
  });

  it('ignores any status or extra field passed in', () => {
    const state = creation.createProductState({
      ...full,
      status: 'ACTIVE',
      stock: 50,
    } as NewProductDefinition);
    expect(state.status).toBe<ProductStatus>('DRAFT');
    expect(state).not.toHaveProperty('stock');
  });

  it('is deterministic: identical inputs give equal states', () => {
    expect(creation.createProductState(full)).toEqual(
      creation.createProductState(full),
    );
  });

  it.each([
    ['a lowercase SKU', { sku: 'laptop-15-pro' }],
    ['a padded name', { name: ' Laptop ' }],
    ['a 3-decimal price', { sellingPrice: 9.999 }],
    ['a lowercase currency', { currency: 'eur' }],
    ['a short barcode', { barcode: '123' }],
  ])('rejects %s without correcting it', (_, override) => {
    expect(() => creation.createProductState({ ...full, ...override })).toThrow(
      InvalidProductStateError,
    );
  });

  it('returns a frozen state that cannot be mutated', () => {
    const state = creation.createProductState(full);
    expect(Object.isFrozen(state)).toBe(true);
    expect(() => {
      (state as { sellingPrice: number }).sellingPrice = 1;
    }).toThrow(TypeError);
  });

  it('is unaffected by later changes to the input', () => {
    const input = { ...full };
    const state = creation.createProductState(input);
    input.name = 'Changed';
    expect(state.name).toBe('Laptop 15 Pro');
  });
});
