import { ProductStateCapabilitiesServiceImpl } from '../../../product-state/services/product-state-capabilities/product-state-capabilities.implementation.service.js';
import { ProductStateCreationServiceImpl } from '../../../product-state/services/product-state-creation/product-state-creation.implementation.service.js';
import { ProductStateIdentityServiceImpl } from '../../../product-state/services/product-state-identity/product-state-identity.implementation.service.js';
import { ProductStateInvariantsServiceImpl } from '../../../product-state/services/product-state-invariants/product-state-invariants.implementation.service.js';
import { ProductStateServiceImpl } from '../../../product-state/services/product-state.implementation.service.js';
import { ProductState } from '../../../product-state/types/product-state.type.js';
import { ProductStateErrorCode } from '../../../product-state/types/product-state-error-code.enum.js';
import { ProductStatus } from '../../../product-state/types/product-status.type.js';
import { ProductIdentifierErrorCode } from '../../types/product-identifier-error-code.enum.js';
import { ProductIdentifierInvariantsServiceImpl } from '../product-identifier-invariants/product-identifier-invariants.implementation.service.js';
import { ProductIdentifierLookupServiceImpl } from './product-identifier-lookup.implementation.service.js';

describe('ProductIdentifierLookupServiceImpl', () => {
  const stateInvariants = new ProductStateInvariantsServiceImpl();
  const productState = new ProductStateServiceImpl(
    stateInvariants,
    new ProductStateCreationServiceImpl(stateInvariants),
    new ProductStateIdentityServiceImpl(stateInvariants),
    new ProductStateCapabilitiesServiceImpl(stateInvariants),
  );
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
  const lookup = new ProductIdentifierLookupServiceImpl(invariants);

  it.each([
    ['PRODUCT_ID', 'PRODUCT-2'],
    ['SKU', 'PHONE-X'],
    ['BARCODE', '5901234123457'],
  ] as const)('finds a product by %s', (type, value) => {
    expect(lookup.findProductByIdentifier(type, value, catalog)).toBe(phone);
  });

  it('finds archived products, which keep their identifiers', () => {
    expect(lookup.findProductByIdentifier('SKU', 'TABLET-OLD', catalog)).toBe(
      oldTablet,
    );
  });

  it.each([
    ['SKU', 'UNKNOWN'],
    ['SKU', 'phone-x'],
    ['BARCODE', '96385074'],
  ] as const)('returns null for %s %s', (type, value) => {
    expect(lookup.findProductByIdentifier(type, value, catalog)).toBeNull();
  });

  it('never matches a missing barcode', () => {
    expect(
      lookup.findProductByIdentifier('BARCODE', null as never, catalog),
    ).toBeNull();
  });

  it('rejects an unknown identifier type', () => {
    expect(() =>
      lookup.findProductByIdentifier('NAME' as never, 'Phone', catalog),
    ).toThrow(errorWith(ProductIdentifierErrorCode.INVALID_IDENTIFIER_TYPE));
  });

  it('checks the collection first', () => {
    expect(() =>
      lookup.findProductByIdentifier('NAME' as never, 'x', null as never),
    ).toThrow(errorWith(ProductIdentifierErrorCode.INVALID_PRODUCT_COLLECTION));
  });
});
