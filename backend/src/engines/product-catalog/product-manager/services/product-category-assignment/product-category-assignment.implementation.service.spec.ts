import { ProductStateCapabilitiesServiceImpl } from '../../../product-state/services/product-state-capabilities/product-state-capabilities.implementation.service.js';
import { ProductStateCreationServiceImpl } from '../../../product-state/services/product-state-creation/product-state-creation.implementation.service.js';
import { ProductStateIdentityServiceImpl } from '../../../product-state/services/product-state-identity/product-state-identity.implementation.service.js';
import { ProductStateInvariantsServiceImpl } from '../../../product-state/services/product-state-invariants/product-state-invariants.implementation.service.js';
import { ProductStateTransitionServiceImpl } from '../../../product-state/services/product-state-transition/product-state-transition.implementation.service.js';
import { ProductStateServiceImpl } from '../../../product-state/services/product-state.implementation.service.js';
import { ProductState } from '../../../product-state/types/product-state.type.js';
import { ProductStateErrorCode } from '../../../product-state/types/product-state-error-code.enum.js';
import { ProductStatus } from '../../../product-state/types/product-status.type.js';
import { ProductChangeErrorCode } from '../../types/product-change-error-code.enum.js';
import { ProductChangeInvariantsServiceImpl } from '../product-change-invariants/product-change-invariants.implementation.service.js';
import { ProductCategoryAssignmentServiceImpl } from './product-category-assignment.implementation.service.js';

describe('ProductCategoryAssignmentServiceImpl', () => {
  const stateInvariants = new ProductStateInvariantsServiceImpl();
  const categoryAssignment = new ProductCategoryAssignmentServiceImpl(
    new ProductChangeInvariantsServiceImpl(
      new ProductStateServiceImpl(
        stateInvariants,
        new ProductStateCreationServiceImpl(stateInvariants),
        new ProductStateIdentityServiceImpl(stateInvariants),
        new ProductStateCapabilitiesServiceImpl(stateInvariants),
      ),
    ),
    new ProductStateTransitionServiceImpl(stateInvariants),
  );
  const productIn = (
    status: ProductStatus,
    categoryId: string | null = null,
  ): ProductState =>
    Object.freeze({
      productId: 'PRODUCT-1',
      sku: 'LAPTOP-15-PRO',
      barcode: null,
      name: 'Laptop 15 Pro',
      description: '',
      categoryId,
      unitOfMeasure: 'PIECE',
      sellingPrice: 1299.99,
      currency: 'EUR',
      status,
    });
  const errorWith = (code: ProductChangeErrorCode | ProductStateErrorCode) =>
    expect.objectContaining({ code });

  it.each<ProductStatus>(['DRAFT', 'ACTIVE', 'INACTIVE'])(
    'assigns a category to a %s product',
    (status) => {
      const current = productIn(status);
      const { state, changedFields } = categoryAssignment.assignProductCategory(
        current,
        'LAPTOPS',
      );

      expect(state).toEqual({ ...current, categoryId: 'LAPTOPS' });
      expect(changedFields).toEqual(['categoryId']);
    },
  );

  it('moves a product to another category', () => {
    const { state } = categoryAssignment.assignProductCategory(
      productIn('ACTIVE', 'LAPTOPS'),
      'GAMING-LAPTOPS',
    );
    expect(state.categoryId).toBe('GAMING-LAPTOPS');
  });

  it('removes the current category with null', () => {
    const { state, changedFields } = categoryAssignment.assignProductCategory(
      productIn('ACTIVE', 'LAPTOPS'),
      null,
    );
    expect(state.categoryId).toBeNull();
    expect(changedFields).toEqual(['categoryId']);
  });

  it.each<string | null>(['LAPTOPS', null])(
    'reports no change when the category is already %s',
    (categoryId) => {
      const current = productIn('ACTIVE', categoryId);
      const { state, changedFields } = categoryAssignment.assignProductCategory(
        current,
        categoryId,
      );
      expect(state).toEqual(current);
      expect(changedFields).toEqual([]);
    },
  );

  it('returns a new frozen state and leaves the given one untouched', () => {
    const current = productIn('DRAFT');
    const { state } = categoryAssignment.assignProductCategory(
      current,
      'LAPTOPS',
    );
    expect(state).not.toBe(current);
    expect(Object.isFrozen(state)).toBe(true);
    expect(current.categoryId).toBeNull();
  });

  describe('check order', () => {
    it.each([undefined, 42, {}])(
      'rejects %s as INVALID_CATEGORY_ASSIGNMENT before checking the product',
      (categoryId) => {
        expect(() =>
          categoryAssignment.assignProductCategory(
            productIn('ARCHIVED'),
            categoryId as never,
          ),
        ).toThrow(
          errorWith(ProductChangeErrorCode.INVALID_CATEGORY_ASSIGNMENT),
        );
      },
    );

    it.each<string | null>(['LAPTOPS', null])(
      'rejects assigning %s on an archived product',
      (categoryId) => {
        expect(() =>
          categoryAssignment.assignProductCategory(
            productIn('ARCHIVED', 'LAPTOPS'),
            categoryId,
          ),
        ).toThrow(errorWith(ProductChangeErrorCode.PRODUCT_ARCHIVED));
      },
    );

    it.each(['', '   '])(
      'rejects the blank category id %j with the product state error',
      (categoryId) => {
        expect(() =>
          categoryAssignment.assignProductCategory(
            productIn('ACTIVE'),
            categoryId,
          ),
        ).toThrow(errorWith(ProductStateErrorCode.INVALID_CATEGORY_ID));
      },
    );
  });
});
