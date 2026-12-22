import { InvalidProductStateError } from '../../errors/product-state.errors.js';
import { ProductState } from '../../types/product-state.type.js';
import { ProductStateErrorCode } from '../../types/product-state-error-code.enum.js';
import { ProductStatus } from '../../types/product-status.type.js';
import { ProposedProductState } from '../../types/proposed-product-state.type.js';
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
      barcode: null,
      name: 'Laptop 15 Pro',
      description: '',
      categoryId: null,
      unitOfMeasure: 'PIECE',
      sellingPrice: 1299.99,
      currency: 'EUR',
      status,
    });
  /** The current state's fields, with some changed. */
  const proposal = (
    current: ProductState,
    changes: Partial<ProposedProductState>,
  ): ProposedProductState => {
    const { productId: _productId, ...fields } = current;
    return { ...fields, ...changes };
  };
  const move = (from: ProductStatus, to: ProductStatus) => {
    const current = productIn(from);
    return () =>
      transition.transitionProductState(
        current,
        proposal(current, { status: to }),
      );
  };
  const errorWith = (code: ProductStateErrorCode) =>
    expect.objectContaining({ code });

  describe('status lifecycle', () => {
    it.each<[ProductStatus, ProductStatus]>([
      ['DRAFT', 'ACTIVE'],
      ['DRAFT', 'ARCHIVED'],
      ['ACTIVE', 'INACTIVE'],
      ['ACTIVE', 'ARCHIVED'],
      ['INACTIVE', 'ACTIVE'],
      ['INACTIVE', 'ARCHIVED'],
      ['ACTIVE', 'ACTIVE'],
      ['ARCHIVED', 'ARCHIVED'],
    ])('allows %s -> %s', (from, to) => {
      expect(move(from, to)().status).toBe(to);
    });

    it.each<[ProductStatus, ProductStatus]>([
      ['DRAFT', 'INACTIVE'],
      ['ACTIVE', 'DRAFT'],
      ['INACTIVE', 'DRAFT'],
      ['ARCHIVED', 'DRAFT'],
      ['ARCHIVED', 'ACTIVE'],
      ['ARCHIVED', 'INACTIVE'],
    ])('rejects %s -> %s', (from, to) => {
      expect(move(from, to)).toThrow(
        errorWith(ProductStateErrorCode.STATUS_TRANSITION_NOT_ALLOWED),
      );
    });
  });

  describe('SKU changes', () => {
    it('allows changing the SKU while DRAFT, also when activating', () => {
      const current = productIn('DRAFT');
      const next = transition.transitionProductState(
        current,
        proposal(current, { sku: 'LAPTOP-16-PRO', status: 'ACTIVE' }),
      );
      expect(next).toMatchObject({ sku: 'LAPTOP-16-PRO', status: 'ACTIVE' });
    });

    it.each<ProductStatus>(['ACTIVE', 'INACTIVE', 'ARCHIVED'])(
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
    it('allows updating the other fields of an active product', () => {
      const current = productIn('ACTIVE');
      const changes = {
        barcode: '4006381333931',
        name: 'Laptop 15 Pro Max',
        description: 'Updated',
        categoryId: 'LAPTOPS',
        sellingPrice: 1199,
        currency: 'USD',
      };
      expect(
        transition.transitionProductState(current, proposal(current, changes)),
      ).toMatchObject(changes);
    });

    it('rejects a proposal that breaks an invariant', () => {
      const current = productIn('ACTIVE');
      expect(() =>
        transition.transitionProductState(
          current,
          proposal(current, { sellingPrice: -5 }),
        ),
      ).toThrow(errorWith(ProductStateErrorCode.INVALID_SELLING_PRICE));
    });
  });

  describe('identity and immutability', () => {
    it('keeps the product id, even if the proposal carries another one', () => {
      const current = productIn('DRAFT');
      const sneaky = {
        ...proposal(current, {}),
        productId: 'OTHER',
      } as ProposedProductState;
      expect(transition.transitionProductState(current, sneaky).productId).toBe(
        'PRODUCT-1',
      );
    });

    it('returns a new frozen state and leaves the current one unchanged', () => {
      const current = productIn('DRAFT');
      const next = move('DRAFT', 'ACTIVE')();
      expect(Object.isFrozen(next)).toBe(true);
      expect(current.status).toBe<ProductStatus>('DRAFT');
    });

    it('rejects a transition from an invalid current state', () => {
      const invalid = { ...productIn('ACTIVE'), sku: 'bad' };
      expect(() =>
        transition.transitionProductState(invalid, proposal(invalid, {})),
      ).toThrow(InvalidProductStateError);
    });
  });
});
