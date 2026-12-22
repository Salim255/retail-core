import { ProductStateCapabilitiesServiceImpl } from '../../../product-state/services/product-state-capabilities/product-state-capabilities.implementation.service.js';
import { ProductStateCreationServiceImpl } from '../../../product-state/services/product-state-creation/product-state-creation.implementation.service.js';
import { ProductStateIdentityServiceImpl } from '../../../product-state/services/product-state-identity/product-state-identity.implementation.service.js';
import { ProductStateInvariantsServiceImpl } from '../../../product-state/services/product-state-invariants/product-state-invariants.implementation.service.js';
import { ProductStateServiceImpl } from '../../../product-state/services/product-state.implementation.service.js';
import { ProductStateErrorCode } from '../../../product-state/types/product-state-error-code.enum.js';
import { ProductCreationServiceImpl } from './product-creation.implementation.service.js';

describe('ProductCreationServiceImpl', () => {
  const invariants = new ProductStateInvariantsServiceImpl();
  const creation = new ProductCreationServiceImpl(
    new ProductStateServiceImpl(
      invariants,
      new ProductStateCreationServiceImpl(invariants),
      new ProductStateIdentityServiceImpl(invariants),
      new ProductStateCapabilitiesServiceImpl(invariants),
    ),
  );
  const definition = {
    productId: 'PRODUCT-1',
    sku: 'LAPTOP-15-PRO',
    name: 'Laptop 15 Pro',
    sellingPrice: 1299.99,
    currency: 'EUR',
  };

  it('creates a frozen DRAFT product with defaults', () => {
    const product = creation.createProduct(definition);

    expect(product).toEqual({
      ...definition,
      barcode: null,
      description: '',
      categoryId: null,
      unitOfMeasure: 'PIECE',
      status: 'DRAFT',
    });
    expect(Object.isFrozen(product)).toBe(true);
  });

  it('rejects an invalid definition with the product state error', () => {
    expect(() =>
      creation.createProduct({ ...definition, sku: 'bad sku' }),
    ).toThrow(
      expect.objectContaining({ code: ProductStateErrorCode.INVALID_SKU }),
    );
  });
});
