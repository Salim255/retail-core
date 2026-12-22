import { ProductStateCapabilitiesServiceImpl } from '../../../product-state/services/product-state-capabilities/product-state-capabilities.implementation.service.js';
import { ProductStateCreationServiceImpl } from '../../../product-state/services/product-state-creation/product-state-creation.implementation.service.js';
import { ProductStateIdentityServiceImpl } from '../../../product-state/services/product-state-identity/product-state-identity.implementation.service.js';
import { ProductStateInvariantsServiceImpl } from '../../../product-state/services/product-state-invariants/product-state-invariants.implementation.service.js';
import { ProductStateTransitionServiceImpl } from '../../../product-state/services/product-state-transition/product-state-transition.implementation.service.js';
import { ProductStateServiceImpl } from '../../../product-state/services/product-state.implementation.service.js';
import { ProductState } from '../../../product-state/types/product-state.type.js';
import { ProductStateErrorCode } from '../../../product-state/types/product-state-error-code.enum.js';
import { ProductStatus } from '../../../product-state/types/product-status.type.js';
import { ProductIdentifierErrorCode } from '../../types/product-identifier-error-code.enum.js';
import { ProductIdentifierInvariantsServiceImpl } from '../product-identifier-invariants/product-identifier-invariants.implementation.service.js';
import { ProductIdentifierBarcodeRemovalServiceImpl } from './product-identifier-barcode-removal.implementation.service.js';

describe('ProductIdentifierBarcodeRemovalServiceImpl', () => {
  const stateInvariants = new ProductStateInvariantsServiceImpl();
  const productState = new ProductStateServiceImpl(
    stateInvariants,
    new ProductStateCreationServiceImpl(stateInvariants),
    new ProductStateIdentityServiceImpl(stateInvariants),
    new ProductStateCapabilitiesServiceImpl(stateInvariants),
  );
  const transition = new ProductStateTransitionServiceImpl(stateInvariants);
  const invariants = new ProductIdentifierInvariantsServiceImpl(productState);
  const product = (
    productId: string,
    sku: string,
    barcode: string | null,
    status: ProductStatus,
  ): ProductState =>
    Object.freeze({
      productId,
      sku,
      barcode,
      name: sku,
      description: '',
      categoryId: null,
      unitOfMeasure: 'PIECE',
      sellingPrice: 99.99,
      currency: 'EUR',
      status,
    });
  const laptop = product(
    'PRODUCT-1',
    'LAPTOP-15-PRO',
    '4006381333931',
    'DRAFT',
  );
  const phone = product('PRODUCT-2', 'PHONE-X', '5901234123457', 'ACTIVE');
  const mouse = product('PRODUCT-3', 'MOUSE-01', null, 'ACTIVE');
  const oldTablet = product(
    'PRODUCT-4',
    'TABLET-OLD',
    '9780201379624',
    'ARCHIVED',
  );
  const catalog: readonly ProductState[] = Object.freeze([
    laptop,
    phone,
    mouse,
    oldTablet,
  ]);
  const errorWith = (
    code: ProductIdentifierErrorCode | ProductStateErrorCode,
  ) => expect.objectContaining({ code });
  const barcodeRemoval = new ProductIdentifierBarcodeRemovalServiceImpl(
    invariants,
    productState,
    transition,
  );

  it('removes the barcode', () => {
    const change = barcodeRemoval.removeProductBarcode(phone);
    expect(change).toEqual({
      state: { ...phone, barcode: null },
      identifierType: 'BARCODE',
      previousValue: '5901234123457',
      newValue: null,
    });
    expect(Object.isFrozen(change)).toBe(true);
    expect(phone.barcode).toBe('5901234123457');
  });

  it('accepts a product that has no barcode', () => {
    expect(barcodeRemoval.removeProductBarcode(mouse).previousValue).toBeNull();
  });

  it('rejects an archived product', () => {
    expect(() => barcodeRemoval.removeProductBarcode(oldTablet)).toThrow(
      errorWith(ProductIdentifierErrorCode.PRODUCT_ARCHIVED),
    );
  });

  it('rejects an invalid state before checking the status', () => {
    expect(() =>
      barcodeRemoval.removeProductBarcode({ ...oldTablet, name: '' }),
    ).toThrow(errorWith(ProductStateErrorCode.INVALID_NAME));
  });

  it('removes barcodes one product at a time', () => {
    const results = catalog
      .filter((p) => p.status !== 'ARCHIVED' && p !== laptop)
      .map((p) => barcodeRemoval.removeProductBarcode(p).newValue);
    expect(results).toEqual([null, null]);
  });
});
