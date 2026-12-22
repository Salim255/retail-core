import { ProductState } from '../../product-state/types/product-state.types.js';
import {
  PRODUCT_DETAIL_FIELDS,
  PRODUCT_IDENTIFIER_FIELDS,
} from '../constants/product-manager.constants.js';
import {
  buildProductUpdateResult,
  buildProposedProductState,
  getRequestedFields,
} from './product-manager.utils.js';

describe('product manager utils', () => {
  const product: ProductState = Object.freeze({
    productId: 'PRODUCT-1',
    sku: 'LAPTOP-15-PRO',
    barcode: null,
    name: 'Laptop 15 Pro',
    description: '',
    categoryId: null,
    unitOfMeasure: 'PIECE',
    sellingPrice: 1299.99,
    currency: 'EUR',
    status: 'DRAFT',
  });

  describe('getRequestedFields', () => {
    it('returns the present fields in field order', () => {
      expect(
        getRequestedFields(
          { description: 'Laptop', name: 'Laptop' },
          PRODUCT_DETAIL_FIELDS,
        ),
      ).toEqual(['name', 'description']);
    });

    it('treats null as a requested value and undefined as absent', () => {
      expect(
        getRequestedFields(
          { sku: undefined, barcode: null },
          PRODUCT_IDENTIFIER_FIELDS,
        ),
      ).toEqual(['barcode']);
    });

    it('ignores fields outside the allowed list', () => {
      const request = { status: 'ACTIVE', sellingPrice: 1 } as never;
      expect(getRequestedFields(request, PRODUCT_DETAIL_FIELDS)).toEqual([]);
    });
  });

  describe('buildProposedProductState', () => {
    it('keeps the current values and overlays only the requested fields', () => {
      const request = { name: 'Laptop 15', status: 'ARCHIVED' } as never;
      const proposal = buildProposedProductState(product, request, ['name']);

      const { productId: _productId, ...current } = product;
      expect(proposal).toEqual({ ...current, name: 'Laptop 15' });
      expect(proposal).not.toHaveProperty('productId');
    });
  });

  describe('buildProductUpdateResult', () => {
    it('lists only the requested fields whose value changed', () => {
      const after = { ...product, name: 'Laptop 15' };
      const result = buildProductUpdateResult(product, after, [
        'name',
        'description',
      ]);

      expect(result.state).toBe(after);
      expect(result.changedFields).toEqual(['name']);
      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(result.changedFields)).toBe(true);
    });
  });
});
