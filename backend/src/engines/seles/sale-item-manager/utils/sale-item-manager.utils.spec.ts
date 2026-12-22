import { ProductState } from '../../../product-catalog/product-state/types/product-state.type.js';
import { SaleItemState } from '../../sale-state/types/sale-item-state.type.js';
import { SaleState } from '../../sale-state/types/sale-state.type.js';
import {
  buildProposedSaleWithItems,
  buildSaleItemChangeResult,
  buildSaleItemFromProduct,
  buildSaleItemsClearResult,
  findSaleItemById,
  findSaleItemByProductId,
  isNonBlankString,
  isPositiveWholeNumber,
  replaceSaleItemQuantity,
  withoutSaleItem,
} from './sale-item-manager.utils.js';

describe('sale item manager utils', () => {
  const milk: ProductState = Object.freeze({
    productId: 'MILK',
    sku: 'MILK-SKU',
    barcode: null,
    name: 'Milk',
    description: '',
    categoryId: null,
    unitOfMeasure: 'PIECE',
    sellingPrice: 1.5,
    currency: 'EUR',
    status: 'ACTIVE',
  });
  const line = (
    saleItemId: string,
    productId: string,
    quantity: number,
  ): SaleItemState =>
    Object.freeze({
      saleItemId,
      productId,
      productName: productId,
      sku: `${productId}-SKU`,
      quantity,
      unitPrice: 1,
    });
  const items = Object.freeze([
    line('ITEM-1', 'MILK', 2),
    line('ITEM-2', 'BREAD', 3),
  ]);
  const sale = (lines: readonly SaleItemState[]): SaleState =>
    Object.freeze({
      saleId: 'SAL-001',
      locationId: 'ST-001',
      cashierId: 'CSH-001',
      currency: 'EUR',
      customerId: 'CUS-001',
      status: 'OPEN',
      items: lines,
    });

  it.each<[unknown, boolean]>([
    ['ITEM-1', true],
    [' ', false],
    [null, false],
  ])('isNonBlankString(%p) -> %p', (value, expected) => {
    expect(isNonBlankString(value)).toBe(expected);
  });

  it.each<[unknown, boolean]>([
    [1, true],
    [10, true],
    [0, false],
    [-1, false],
    [1.5, false],
    ['1', false],
  ])('isPositiveWholeNumber(%p) -> %p', (value, expected) => {
    expect(isPositiveWholeNumber(value)).toBe(expected);
  });

  it('finds lines by sale item id and by product', () => {
    expect(findSaleItemById(items, 'ITEM-2')).toBe(items[1]);
    expect(findSaleItemById(items, 'ITEM-9')).toBeNull();
    expect(findSaleItemByProductId(items, 'MILK')).toBe(items[0]);
    expect(findSaleItemByProductId(items, 'COFFEE')).toBeNull();
  });

  it('builds a line capturing the product name, SKU and price', () => {
    expect(buildSaleItemFromProduct('ITEM-3', milk, 4)).toEqual({
      saleItemId: 'ITEM-3',
      productId: 'MILK',
      productName: 'Milk',
      sku: 'MILK-SKU',
      quantity: 4,
      unitPrice: 1.5,
    });
  });

  it('replaces a quantity and removes a line, keeping order and the input', () => {
    expect(
      replaceSaleItemQuantity(items, 'ITEM-2', 1).map((item) => item.quantity),
    ).toEqual([2, 1]);
    expect(withoutSaleItem(items, 'ITEM-1')).toEqual([items[1]]);
    expect(items.map((item) => item.quantity)).toEqual([2, 3]);
  });

  it('proposes the same sale with other items', () => {
    expect(buildProposedSaleWithItems(sale(items), [])).toEqual({
      currency: 'EUR',
      customerId: 'CUS-001',
      status: 'OPEN',
      items: [],
    });
  });

  it('reports a line change: new, changed and removed', () => {
    const before = sale([items[0]]);
    const after = sale(items);
    expect(buildSaleItemChangeResult(before, after, 'ITEM-2')).toEqual({
      state: after,
      saleItemId: 'ITEM-2',
      productId: 'BREAD',
      previousQuantity: 0,
      quantity: 3,
    });
    expect(buildSaleItemChangeResult(after, before, 'ITEM-2')).toMatchObject({
      previousQuantity: 3,
      quantity: 0,
    });
    expect(
      Object.isFrozen(buildSaleItemChangeResult(before, after, 'ITEM-2')),
    ).toBe(true);
  });

  it('reports the cleared lines', () => {
    const result = buildSaleItemsClearResult(sale(items), sale([]));
    expect(result.removedItems).toBe(items);
    expect(Object.isFrozen(result)).toBe(true);
  });
});
