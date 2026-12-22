import { ProductStateCapabilitiesServiceImpl } from '../../../product-state/services/product-state-capabilities/product-state-capabilities.implementation.service.js';
import { ProductStateCreationServiceImpl } from '../../../product-state/services/product-state-creation/product-state-creation.implementation.service.js';
import { ProductStateIdentityServiceImpl } from '../../../product-state/services/product-state-identity/product-state-identity.implementation.service.js';
import { ProductStateInvariantsServiceImpl } from '../../../product-state/services/product-state-invariants/product-state-invariants.implementation.service.js';
import { ProductStateTransitionServiceImpl } from '../../../product-state/services/product-state-transition/product-state-transition.implementation.service.js';
import { ProductStateServiceImpl } from '../../../product-state/services/product-state.implementation.service.js';
import {
  ProductState,
  ProductStateErrorCode,
  ProductStatus,
} from '../../../product-state/types/product-state.types.js';
import { ProductChangeErrorCode } from '../../types/product-manager.types.js';
import { ProductChangeInvariantsServiceImpl } from '../product-change-invariants/product-change-invariants.implementation.service.js';
import { ProductIdentifiersUpdateServiceImpl } from './product-identifiers-update.implementation.service.js';

describe('ProductIdentifiersUpdateServiceImpl', () => {
  const stateInvariants = new ProductStateInvariantsServiceImpl();
  const identifiersUpdate = new ProductIdentifiersUpdateServiceImpl(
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
      barcode: null,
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

  it('changes the SKU and barcode of a DRAFT product', () => {
    const current = productIn('DRAFT');
    const { state, changedFields } = identifiersUpdate.updateProductIdentifiers(
      current,
      { sku: 'LAPTOP-15-PRO-2026', barcode: '4006381333931' },
    );

    expect(state).toEqual({
      ...current,
      sku: 'LAPTOP-15-PRO-2026',
      barcode: '4006381333931',
    });
    expect(changedFields).toEqual(['sku', 'barcode']);
    expect(Object.isFrozen(state)).toBe(true);
  });

  it.each<ProductStatus>(['ACTIVE', 'INACTIVE'])(
    'sets and removes the barcode of a %s product',
    (status) => {
      const withBarcode = identifiersUpdate.updateProductIdentifiers(
        productIn(status),
        { barcode: '4006381333931' },
      ).state;
      expect(withBarcode.barcode).toBe('4006381333931');

      const withoutBarcode = identifiersUpdate.updateProductIdentifiers(
        withBarcode,
        { barcode: null },
      );
      expect(withoutBarcode.state.barcode).toBeNull();
      expect(withoutBarcode.changedFields).toEqual(['barcode']);
    },
  );

  it.each<ProductStatus>(['ACTIVE', 'INACTIVE'])(
    'rejects a SKU change on a %s product',
    (status) => {
      expect(() =>
        identifiersUpdate.updateProductIdentifiers(productIn(status), {
          sku: 'OTHER-SKU',
        }),
      ).toThrow(errorWith(ProductStateErrorCode.SKU_CHANGE_NOT_ALLOWED));
    },
  );

  it('allows restating the same SKU outside DRAFT', () => {
    const current = productIn('ACTIVE');
    const { changedFields } = identifiersUpdate.updateProductIdentifiers(
      current,
      { sku: current.sku },
    );
    expect(changedFields).toEqual([]);
  });

  it('never changes fields outside its scope', () => {
    const current = productIn('DRAFT');
    const request = { barcode: '12345678', name: 'Other' } as never;
    const { state } = identifiersUpdate.updateProductIdentifiers(
      current,
      request,
    );
    expect(state).toEqual({ ...current, barcode: '12345678' });
  });

  describe('check order', () => {
    it('checks the request before the product', () => {
      expect(() =>
        identifiersUpdate.updateProductIdentifiers(
          productIn('ARCHIVED'),
          null as never,
        ),
      ).toThrow(errorWith(ProductChangeErrorCode.INVALID_REQUEST));
    });

    it('rejects an archived product', () => {
      expect(() =>
        identifiersUpdate.updateProductIdentifiers(productIn('ARCHIVED'), {
          barcode: null,
        }),
      ).toThrow(errorWith(ProductChangeErrorCode.PRODUCT_ARCHIVED));
    });

    it.each<[object, ProductStateErrorCode]>([
      [{ sku: 'bad sku' }, ProductStateErrorCode.INVALID_SKU],
      [{ barcode: '123' }, ProductStateErrorCode.INVALID_BARCODE],
    ])('rejects new values that break product state: %o', (request, code) => {
      expect(() =>
        identifiersUpdate.updateProductIdentifiers(productIn('DRAFT'), request),
      ).toThrow(errorWith(code));
    });
  });
});
