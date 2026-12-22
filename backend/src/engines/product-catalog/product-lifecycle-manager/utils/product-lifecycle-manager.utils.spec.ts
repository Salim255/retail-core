import { ProductState } from '../../product-state/types/product-state.types.js';
import {
  buildProductLifecycleChange,
  isLifecycleActionAllowedFrom,
  isLifecycleActionGoingOnSale,
  isProductReadyForSale,
} from './product-lifecycle-manager.utils.js';

describe('product lifecycle manager utils', () => {
  const draft = { status: 'DRAFT', sellingPrice: 10 } as ProductState;

  it('checks where an action may start', () => {
    expect(isLifecycleActionAllowedFrom(draft, 'ACTIVATE')).toBe(true);
    expect(isLifecycleActionAllowedFrom(draft, 'REACTIVATE')).toBe(false);
  });

  it.each([
    ['ACTIVATE', true],
    ['REACTIVATE', true],
    ['DEACTIVATE', false],
    ['ARCHIVE', false],
  ] as const)('%s goes on sale: %s', (action, expected) => {
    expect(isLifecycleActionGoingOnSale(action)).toBe(expected);
  });

  it.each([
    [0, false],
    [0.01, true],
    [10, true],
  ])('a price of %s is ready for sale: %s', (sellingPrice, expected) => {
    expect(isProductReadyForSale({ ...draft, sellingPrice })).toBe(expected);
  });

  it('builds a frozen change', () => {
    const active = { ...draft, status: 'ACTIVE' } as ProductState;
    const change = buildProductLifecycleChange(draft, active, 'ACTIVATE');
    expect(change).toEqual({
      state: active,
      action: 'ACTIVATE',
      previousStatus: 'DRAFT',
      newStatus: 'ACTIVE',
    });
    expect(Object.isFrozen(change)).toBe(true);
  });
});
