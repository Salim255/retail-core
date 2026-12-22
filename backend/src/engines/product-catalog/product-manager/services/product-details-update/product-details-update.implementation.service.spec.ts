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
import { ProductDetailsUpdateServiceImpl } from './product-details-update.implementation.service.js';

describe('ProductDetailsUpdateServiceImpl', () => {
  const stateInvariants = new ProductStateInvariantsServiceImpl();
  const detailsUpdate = new ProductDetailsUpdateServiceImpl(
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
  const productIn = (status: ProductStatus): ProductState =>
    Object.freeze({
      productId: 'PRODUCT-1',
      sku: 'LAPTOP-15-PRO',
      barcode: '4006381333931',
      name: 'Laptop 15 Pro',
      description: '',
      categoryId: null,
      unitOfMeasure: 'PIECE',
      sellingPrice: 1299.99,
      currency: 'EUR',
      status,
    });
  const errorWith = (code: ProductChangeErrorCode | ProductStateErrorCode) =>
    expect.objectContaining({ code });

  it('changes only the requested details', () => {
    const current = productIn('ACTIVE');
    const { state, changedFields } = detailsUpdate.updateProductDetails(
      current,
      { name: 'Laptop 15 Pro (2026)', description: 'Lightweight laptop' },
    );

    expect(state).toEqual({
      ...current,
      name: 'Laptop 15 Pro (2026)',
      description: 'Lightweight laptop',
    });
    expect(changedFields).toEqual(['name', 'description']);
  });

  it('returns a new frozen state and leaves the given one untouched', () => {
    const current = productIn('DRAFT');
    const { state } = detailsUpdate.updateProductDetails(current, {
      description: 'Lightweight 15-inch laptop',
    });

    expect(state).not.toBe(current);
    expect(Object.isFrozen(state)).toBe(true);
    expect(current.description).toBe('');
  });

  it('reports no changed fields when the values are the same', () => {
    const current = productIn('ACTIVE');
    const { state, changedFields } = detailsUpdate.updateProductDetails(
      current,
      { name: current.name },
    );
    expect(state).toEqual(current);
    expect(changedFields).toEqual([]);
  });

  it('never changes fields outside its scope', () => {
    const current = productIn('ACTIVE');
    const request = {
      name: 'Laptop',
      status: 'ARCHIVED',
      sellingPrice: 1,
      sku: 'OTHER',
      productId: 'OTHER',
      categoryId: 'LAPTOPS',
    } as never;
    const { state } = detailsUpdate.updateProductDetails(current, request);

    expect(state).toEqual({ ...current, name: 'Laptop' });
  });

  describe('check order', () => {
    it('checks the request before the product', () => {
      expect(() =>
        detailsUpdate.updateProductDetails(productIn('ARCHIVED'), {}),
      ).toThrow(errorWith(ProductChangeErrorCode.NO_FIELDS_TO_UPDATE));
    });

    it('rejects an archived product', () => {
      expect(() =>
        detailsUpdate.updateProductDetails(productIn('ARCHIVED'), {
          name: 'Laptop',
        }),
      ).toThrow(errorWith(ProductChangeErrorCode.PRODUCT_ARCHIVED));
    });

    it.each<[object, ProductStateErrorCode]>([
      [{ name: '   ' }, ProductStateErrorCode.INVALID_NAME],
      [{ name: 'x'.repeat(201) }, ProductStateErrorCode.INVALID_NAME],
      [
        { description: 'x'.repeat(2001) },
        ProductStateErrorCode.INVALID_DESCRIPTION,
      ],
    ])('rejects new values that break product state: %o', (request, code) => {
      expect(() =>
        detailsUpdate.updateProductDetails(productIn('ACTIVE'), request),
      ).toThrow(errorWith(code));
    });
  });
});
