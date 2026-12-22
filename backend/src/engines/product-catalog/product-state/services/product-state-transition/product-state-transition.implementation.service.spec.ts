import { InvalidProductStateError } from '../../errors/product-state.errors.js';
import {
  ProductState,
  ProductStateErrorCode,
  ProductStatus,
  ProposedProductState,
} from '../../types/product-state.types.js';
import { ProductStateInvariantsServiceImpl } from '../product-state-invariants/product-state-invariants.implementation.service.js';
import { ProductStateTransitionServiceImpl } from './product-state-transition.implementation.service.js';

describe('ProductStateTransitionServiceImpl', () => {
  const transition = new ProductStateTransitionServiceImpl(
    new ProductStateInvariantsServiceImpl(),
  );
  const productIn = (status: ProductStatus): ProductState =>
    Object.freeze({
      productId: 'PRODUCT-1',
      sku: 'LAPTOP-15-PRO',
      name: 'Laptop 15 Pro',
      description: '',
      status,
    });
  const proposal = (
    current: ProductState,
    changes: Partial<ProposedProductState>,
  ): ProposedProductState => ({
    sku: current.sku,
    name: current.name,
    description: current.description,
    status: current.status,
    ...changes,
  });
  const errorWith = (code: ProductStateErrorCode) =>
    expect.objectContaining({ code });

  describe('status lifecycle', () => {
    it.each([
      [ProductStatus.DRAFT, ProductStatus.ACTIVE],
      [ProductStatus.ACTIVE, ProductStatus.DISCONTINUED],
      [ProductStatus.DISCONTINUED, ProductStatus.ACTIVE],
      [ProductStatus.ACTIVE, ProductStatus.ACTIVE],
    ])('allows %s -> %s', (from, to) => {
      const current = productIn(from);
      expect(
        transition.transitionProductState(
          current,
          proposal(current, { status: to }),
        ).status,
      ).toBe(to);
    });

    it.each([
      [ProductStatus.DRAFT, ProductStatus.DISCONTINUED],
      [ProductStatus.ACTIVE, ProductStatus.DRAFT],
      [ProductStatus.DISCONTINUED, ProductStatus.DRAFT],
    ])('rejects %s -> %s', (from, to) => {
      const current = productIn(from);
      expect(() =>
        transition.transitionProductState(
          current,
          proposal(current, { status: to }),
        ),
      ).toThrow(errorWith(ProductStateErrorCode.STATUS_TRANSITION_NOT_ALLOWED));
    });
  });

  describe('SKU changes', () => {
    it('allows changing the SKU while DRAFT', () => {
      const current = productIn(ProductStatus.DRAFT);
      expect(
        transition.transitionProductState(
          current,
          proposal(current, { sku: 'LAPTOP-16-PRO' }),
        ).sku,
      ).toBe('LAPTOP-16-PRO');
    });

    it('allows changing the SKU in the same step as activation', () => {
      const current = productIn(ProductStatus.DRAFT);
      const next = transition.transitionProductState(
        current,
        proposal(current, {
          sku: 'LAPTOP-16-PRO',
          status: ProductStatus.ACTIVE,
        }),
      );
      expect(next).toMatchObject({
        sku: 'LAPTOP-16-PRO',
        status: ProductStatus.ACTIVE,
      });
    });

    it.each([ProductStatus.ACTIVE, ProductStatus.DISCONTINUED])(
      'rejects changing the SKU while %s',
      (status) => {
        const current = productIn(status);
        expect(() =>
          transition.transitionProductState(
            current,
            proposal(current, { sku: 'LAPTOP-16-PRO' }),
          ),
        ).toThrow(errorWith(ProductStateErrorCode.SKU_CHANGE_NOT_ALLOWED));
      },
    );
  });

  describe('definition changes', () => {
    it.each([
      ProductStatus.DRAFT,
      ProductStatus.ACTIVE,
      ProductStatus.DISCONTINUED,
    ])('allows renaming and re-describing while %s', (status) => {
      const current = productIn(status);
      const next = transition.transitionProductState(
        current,
        proposal(current, { name: 'Laptop 15 Pro Max', description: 'New' }),
      );
      expect(next).toMatchObject({
        name: 'Laptop 15 Pro Max',
        description: 'New',
      });
    });

    it('rejects a proposal that breaks an invariant', () => {
      const current = productIn(ProductStatus.ACTIVE);
      expect(() =>
        transition.transitionProductState(
          current,
          proposal(current, { name: '' }),
        ),
      ).toThrow(errorWith(ProductStateErrorCode.INVALID_NAME));
    });
  });

  describe('identity and immutability', () => {
    it('keeps the product id, even if the proposal carries another one', () => {
      const current = productIn(ProductStatus.DRAFT);
      const sneaky = {
        ...proposal(current, {}),
        productId: 'OTHER',
      } as ProposedProductState;
      expect(transition.transitionProductState(current, sneaky).productId).toBe(
        'PRODUCT-1',
      );
    });

    it('returns a new frozen state and leaves the current one unchanged', () => {
      const current = productIn(ProductStatus.DRAFT);
      const next = transition.transitionProductState(
        current,
        proposal(current, { status: ProductStatus.ACTIVE }),
      );
      expect(next).not.toBe(current);
      expect(Object.isFrozen(next)).toBe(true);
      expect(current.status).toBe(ProductStatus.DRAFT);
    });

    it('rejects a transition from an invalid current state', () => {
      const invalid = { ...productIn(ProductStatus.ACTIVE), sku: 'bad' };
      expect(() =>
        transition.transitionProductState(invalid, proposal(invalid, {})),
      ).toThrow(InvalidProductStateError);
    });
  });
});
