import { InvalidProductStateError } from '../../errors/product-state.errors.js';
import { ProductStatus } from '../../types/product-state.types.js';
import { ProductStateInvariantsServiceImpl } from '../product-state-invariants/product-state-invariants.implementation.service.js';
import { ProductStateCreationServiceImpl } from './product-state-creation.implementation.service.js';

describe('ProductStateCreationServiceImpl', () => {
  const creation = new ProductStateCreationServiceImpl(
    new ProductStateInvariantsServiceImpl(),
  );
  const definition = {
    productId: 'PRODUCT-1',
    sku: 'LAPTOP-15-PRO',
    name: 'Laptop 15 Pro',
    description: 'A 15-inch laptop',
  };

  it('creates a DRAFT product from its definition', () => {
    expect(creation.createProductState(definition)).toEqual({
      ...definition,
      status: ProductStatus.DRAFT,
    });
  });

  it('defaults the description to an empty string', () => {
    const { productId, sku, name } = definition;
    expect(
      creation.createProductState({ productId, sku, name }).description,
    ).toBe('');
  });

  it('ignores any status or extra field passed in', () => {
    const state = creation.createProductState({
      ...definition,
      status: ProductStatus.ACTIVE,
      price: 999,
    } as typeof definition);
    expect(state.status).toBe(ProductStatus.DRAFT);
    expect(state).not.toHaveProperty('price');
  });

  it('is deterministic: identical inputs give equal states', () => {
    expect(creation.createProductState(definition)).toEqual(
      creation.createProductState(definition),
    );
  });

  it('rejects an invalid definition without correcting it', () => {
    expect(() =>
      creation.createProductState({ ...definition, sku: 'laptop-15-pro' }),
    ).toThrow(InvalidProductStateError);
    expect(() =>
      creation.createProductState({ ...definition, name: ' Laptop ' }),
    ).toThrow(InvalidProductStateError);
  });

  it('returns a frozen state that cannot be mutated', () => {
    const state = creation.createProductState(definition);
    expect(Object.isFrozen(state)).toBe(true);
    expect(() => {
      (state as { status: ProductStatus }).status = ProductStatus.ACTIVE;
    }).toThrow(TypeError);
  });

  it('is unaffected by later changes to the input', () => {
    const input = { ...definition };
    const state = creation.createProductState(input);
    input.name = 'Changed';
    expect(state.name).toBe('Laptop 15 Pro');
  });
});
