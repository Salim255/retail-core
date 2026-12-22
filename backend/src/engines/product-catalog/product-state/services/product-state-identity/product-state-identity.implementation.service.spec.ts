import { InvalidProductStateError } from '../../errors/product-state.errors.js';
import { ProductState } from '../../types/product-state.types.js';
import { ProductStateInvariantsServiceImpl } from '../product-state-invariants/product-state-invariants.implementation.service.js';
import { ProductStateTransitionServiceImpl } from '../product-state-transition/product-state-transition.implementation.service.js';
import { ProductStateIdentityServiceImpl } from './product-state-identity.implementation.service.js';

describe('ProductStateIdentityServiceImpl', () => {
  const invariants = new ProductStateInvariantsServiceImpl();
  const identity = new ProductStateIdentityServiceImpl(invariants);
  const draft: ProductState = Object.freeze({
    productId: 'PRODUCT-1',
    sku: 'LAPTOP-15-PRO',
    barcode: null,
    name: 'Laptop 15 Pro',
    description: '',
    categoryId: null,
    unitOfMeasure: 'PIECE',
    sellingPrice: 1299.99,
    currency: 'EUR',
    status: 'DRAFT',
  });

  it('returns only the product id', () => {
    expect(identity.getProductIdentity(draft)).toEqual({
      productId: 'PRODUCT-1',
    });
  });

  it('returns a frozen identity', () => {
    expect(Object.isFrozen(identity.getProductIdentity(draft))).toBe(true);
  });

  it('stays the same through SKU, definition and status changes', () => {
    const transition = new ProductStateTransitionServiceImpl(invariants);
    const renamed = transition.transitionProductState(draft, {
      ...draft,
      sku: 'LAPTOP-16-PRO',
      name: 'Laptop 16 Pro',
      sellingPrice: 1499,
    });
    const active = transition.transitionProductState(renamed, {
      ...renamed,
      status: 'ACTIVE',
    });
    expect(identity.getProductIdentity(active)).toEqual(
      identity.getProductIdentity(draft),
    );
  });

  it('rejects an invalid state', () => {
    expect(() =>
      identity.getProductIdentity({ ...draft, productId: ' ' }),
    ).toThrow(InvalidProductStateError);
  });
});
