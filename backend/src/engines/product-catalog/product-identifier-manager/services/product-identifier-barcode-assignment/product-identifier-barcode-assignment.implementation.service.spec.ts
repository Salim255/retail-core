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
import { ProductIdentifierBarcodeAssignmentServiceImpl } from './product-identifier-barcode-assignment.implementation.service.js';

describe('ProductIdentifierBarcodeAssignmentServiceImpl', () => {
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
  const barcodeAssignment = new ProductIdentifierBarcodeAssignmentServiceImpl(
    invariants,
    transition,
  );

  it('gives a barcode to a product without one', () => {
    const change = barcodeAssignment.assignProductBarcode(
      mouse,
      '96385074',
      catalog,
    );
    expect(change).toEqual({
      state: { ...mouse, barcode: '96385074' },
      identifierType: 'BARCODE',
      previousValue: null,
      newValue: '96385074',
    });
    expect(Object.isFrozen(change)).toBe(true);
  });

  it('replaces the barcode of an active product', () => {
    const change = barcodeAssignment.assignProductBarcode(
      phone,
      '96385074',
      catalog,
    );
    expect(change.previousValue).toBe('5901234123457');
    expect(change.newValue).toBe('96385074');
  });

  it.each(['4006381333931', '9780201379624'])(
    'rejects the barcode %s used by another product',
    (barcode) => {
      expect(() =>
        barcodeAssignment.assignProductBarcode(mouse, barcode, catalog),
      ).toThrow(errorWith(ProductIdentifierErrorCode.BARCODE_ALREADY_IN_USE));
    },
  );

  describe('check order', () => {
    it.each([null, undefined, 4006381333931])(
      'rejects %s as BARCODE_REQUIRED first',
      (barcode) => {
        expect(() =>
          barcodeAssignment.assignProductBarcode(
            oldTablet,
            barcode as never,
            null as never,
          ),
        ).toThrow(errorWith(ProductIdentifierErrorCode.BARCODE_REQUIRED));
      },
    );

    it('rejects a product that is not registered', () => {
      expect(() =>
        barcodeAssignment.assignProductBarcode(mouse, '96385074', [phone]),
      ).toThrow(errorWith(ProductIdentifierErrorCode.PRODUCT_NOT_REGISTERED));
    });

    it('rejects an archived product', () => {
      expect(() =>
        barcodeAssignment.assignProductBarcode(oldTablet, '96385074', catalog),
      ).toThrow(errorWith(ProductIdentifierErrorCode.PRODUCT_ARCHIVED));
    });

    it('rejects an invalid barcode before checking uniqueness', () => {
      expect(() =>
        barcodeAssignment.assignProductBarcode(mouse, '123', catalog),
      ).toThrow(errorWith(ProductStateErrorCode.INVALID_BARCODE));
    });
  });
});
