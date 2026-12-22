import { AvailableQuantityCalculationServiceImpl } from '../../../../inventory/inventory-availability/services/available-quantity-calculation/available-quantity-calculation.implementation.service.js';
import { InventoryAvailabilityServiceImpl } from '../../../../inventory/inventory-availability/services/inventory-availability.implementation.service.js';
import { RequestedQuantityValidationServiceImpl } from '../../../../inventory/inventory-availability/services/requested-quantity-validation/requested-quantity-validation.implementation.service.js';
import { StockAvailabilityCheckServiceImpl } from '../../../../inventory/inventory-availability/services/stock-availability-check/stock-availability-check.implementation.service.js';
import { InventoryStockStateServiceImpl } from '../../../../inventory/inventory-stock-state/services/inventory-stock-state.implementation.service.js';
import { StockStateCreationServiceImpl } from '../../../../inventory/inventory-stock-state/services/stock-state-creation/stock-state-creation.implementation.service.js';
import { StockStateDerivedPropertiesServiceImpl } from '../../../../inventory/inventory-stock-state/services/stock-state-derived-properties/stock-state-derived-properties.implementation.service.js';
import { StockStateInvariantsServiceImpl } from '../../../../inventory/inventory-stock-state/services/stock-state-invariants/stock-state-invariants.implementation.service.js';
import { StockState } from '../../../../inventory/inventory-stock-state/types/stock-state.type.js';
import { ProductStateCapabilitiesServiceImpl } from '../../../../product-catalog/product-state/services/product-state-capabilities/product-state-capabilities.implementation.service.js';
import { ProductStateCreationServiceImpl } from '../../../../product-catalog/product-state/services/product-state-creation/product-state-creation.implementation.service.js';
import { ProductStateIdentityServiceImpl } from '../../../../product-catalog/product-state/services/product-state-identity/product-state-identity.implementation.service.js';
import { ProductStateInvariantsServiceImpl } from '../../../../product-catalog/product-state/services/product-state-invariants/product-state-invariants.implementation.service.js';
import { ProductStateServiceImpl } from '../../../../product-catalog/product-state/services/product-state.implementation.service.js';
import { ProductState } from '../../../../product-catalog/product-state/types/product-state.type.js';
import { SaleStateCreationServiceImpl } from '../../../../seles/sale-state/services/sale-state-creation/sale-state-creation.implementation.service.js';
import { SaleStateIdentityServiceImpl } from '../../../../seles/sale-state/services/sale-state-identity/sale-state-identity.implementation.service.js';
import { SaleStateInvariantsServiceImpl } from '../../../../seles/sale-state/services/sale-state-invariants/sale-state-invariants.implementation.service.js';
import { SaleStateTotalsServiceImpl } from '../../../../seles/sale-state/services/sale-state-totals/sale-state-totals.implementation.service.js';
import { SaleStateTransitionServiceImpl } from '../../../../seles/sale-state/services/sale-state-transition/sale-state-transition.implementation.service.js';
import { SaleStateServiceImpl } from '../../../../seles/sale-state/services/sale-state.implementation.service.js';
import { SaleItemState } from '../../../../seles/sale-state/types/sale-item-state.type.js';
import { SaleState } from '../../../../seles/sale-state/types/sale-state.type.js';
import { SaleStatus } from '../../../../seles/sale-state/types/sale-status.type.js';
import { SaleItemChangeErrorCode } from '../../types/sale-item-change-error-code.enum.js';
import { SaleItemInvariantsServiceImpl } from '../sale-item-invariants/sale-item-invariants.implementation.service.js';
import { SaleItemAdditionServiceImpl } from './sale-item-addition.implementation.service.js';

describe('SaleItemAdditionServiceImpl', () => {
  // Sale State
  const saleInvariants = new SaleStateInvariantsServiceImpl();
  const saleState = new SaleStateServiceImpl(
    saleInvariants,
    new SaleStateCreationServiceImpl(saleInvariants),
    new SaleStateIdentityServiceImpl(saleInvariants),
    new SaleStateTotalsServiceImpl(saleInvariants),
  );
  const transition = new SaleStateTransitionServiceImpl(saleInvariants);
  // Product Catalog
  const productInvariants = new ProductStateInvariantsServiceImpl();
  const productState = new ProductStateServiceImpl(
    productInvariants,
    new ProductStateCreationServiceImpl(productInvariants),
    new ProductStateIdentityServiceImpl(productInvariants),
    new ProductStateCapabilitiesServiceImpl(productInvariants),
  );
  // Inventory
  const stockInvariants = new StockStateInvariantsServiceImpl();
  const stockState = new InventoryStockStateServiceImpl(
    stockInvariants,
    new StockStateCreationServiceImpl(stockInvariants),
    new StockStateDerivedPropertiesServiceImpl(stockInvariants),
  );
  const availableQuantity = new AvailableQuantityCalculationServiceImpl(
    stockState,
  );
  const availability = new InventoryAvailabilityServiceImpl(
    availableQuantity,
    new StockAvailabilityCheckServiceImpl(
      new RequestedQuantityValidationServiceImpl(),
      availableQuantity,
    ),
  );
  const invariants = new SaleItemInvariantsServiceImpl(
    saleState,
    productState,
    stockState,
    availability,
  );

  const product = (
    productId: string,
    name: string,
    sellingPrice: number,
    changes: Partial<ProductState> = {},
  ): ProductState =>
    Object.freeze({
      productId,
      sku: `${productId}-SKU`,
      barcode: null,
      name,
      description: '',
      categoryId: null,
      unitOfMeasure: 'PIECE',
      sellingPrice,
      currency: 'EUR',
      status: 'ACTIVE',
      ...changes,
    });
  const milk = product('MILK', 'Milk', 1.5);
  const bread = product('BREAD', 'Bread', 1.2);
  const coffee = product('COFFEE', 'Coffee', 5.5);
  /** Stock of a product at ST-001: 20 physical, 0 reserved unless given. */
  const stockOf = (
    productId: string,
    physicalQuantity = 20,
    reservedQuantity = 0,
    locationId = 'ST-001',
  ): StockState =>
    Object.freeze({
      productId,
      locationId,
      physicalQuantity,
      reservedQuantity,
    });
  const lineOf = (
    saleItemId: string,
    from: ProductState,
    quantity: number,
  ): SaleItemState =>
    Object.freeze({
      saleItemId,
      productId: from.productId,
      productName: from.name,
      sku: from.sku,
      quantity,
      unitPrice: from.sellingPrice,
    });
  const saleWith = (
    items: SaleItemState[] = [],
    status: SaleStatus = 'OPEN',
    customerId: string | null = null,
  ): SaleState =>
    Object.freeze({
      saleId: 'SAL-001',
      locationId: 'ST-001',
      cashierId: 'CSH-001',
      currency: 'EUR',
      customerId,
      status,
      items: Object.freeze(items),
    });
  const errorWith = (code: SaleItemChangeErrorCode) =>
    expect.objectContaining({ code });
  const addition = new SaleItemAdditionServiceImpl(invariants, transition);

  it('adds a new line capturing name, SKU and price', () => {
    const result = addition.addSaleItem(
      saleWith(),
      { saleItemId: 'ITEM-1', quantity: 2 },
      milk,
      stockOf('MILK'),
    );
    expect(result.state.items).toEqual([lineOf('ITEM-1', milk, 2)]);
    expect(result).toMatchObject({
      saleItemId: 'ITEM-1',
      productId: 'MILK',
      previousQuantity: 0,
      quantity: 2,
    });
    expect(saleState.calculateSaleTotal(result.state)).toBe(3);
  });

  it('appends new lines in scanning order', () => {
    const sale = saleWith([lineOf('ITEM-1', milk, 2)]);
    const result = addition.addSaleItem(
      sale,
      { saleItemId: 'ITEM-2', quantity: 3 },
      bread,
      stockOf('BREAD'),
    );
    expect(result.state.items.map((item) => item.productId)).toEqual([
      'MILK',
      'BREAD',
    ]);
  });

  it('increases the existing line of a product already in the sale', () => {
    const sale = saleWith([
      lineOf('ITEM-1', milk, 2),
      lineOf('ITEM-2', bread, 3),
    ]);
    const result = addition.addSaleItem(
      sale,
      { saleItemId: 'ITEM-9', quantity: 1 },
      milk,
      stockOf('MILK'),
    );
    expect(result.state.items).toEqual([
      lineOf('ITEM-1', milk, 3),
      lineOf('ITEM-2', bread, 3),
    ]);
    expect(result).toMatchObject({
      saleItemId: 'ITEM-1',
      previousQuantity: 2,
      quantity: 3,
    });
  });

  it('keeps the price captured when the line was first added', () => {
    const sale = saleWith([lineOf('ITEM-1', milk, 1)]);
    const result = addition.addSaleItem(
      sale,
      { saleItemId: 'ITEM-1', quantity: 1 },
      { ...milk, sellingPrice: 1.99 },
      stockOf('MILK'),
    );
    expect(result.state.items[0]).toMatchObject({
      quantity: 2,
      unitPrice: 1.5,
    });
  });

  it('checks stock for the resulting line quantity', () => {
    const sale = saleWith([lineOf('ITEM-1', milk, 4)]);
    expect(() =>
      addition.addSaleItem(
        sale,
        { saleItemId: 'ITEM-1', quantity: 2 },
        milk,
        stockOf('MILK', 5),
      ),
    ).toThrow(errorWith(SaleItemChangeErrorCode.INSUFFICIENT_STOCK));
    expect(
      addition.addSaleItem(
        sale,
        { saleItemId: 'ITEM-1', quantity: 1 },
        milk,
        stockOf('MILK', 5),
      ).quantity,
    ).toBe(5);
  });

  it('counts reserved units as unavailable', () => {
    expect(() =>
      addition.addSaleItem(
        saleWith(),
        { saleItemId: 'ITEM-1', quantity: 3 },
        milk,
        stockOf('MILK', 4, 2),
      ),
    ).toThrow(errorWith(SaleItemChangeErrorCode.INSUFFICIENT_STOCK));
  });

  it('keeps the customer, status, currency and identity; returns frozen; leaves inputs untouched', () => {
    const sale = saleWith([], 'OPEN', 'CUS-001');
    const result = addition.addSaleItem(
      sale,
      { saleItemId: 'ITEM-1', quantity: 1 },
      milk,
      stockOf('MILK'),
    );
    expect(result.state).toMatchObject({
      saleId: 'SAL-001',
      locationId: 'ST-001',
      currency: 'EUR',
      customerId: 'CUS-001',
      status: 'OPEN',
    });
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.state.items[0])).toBe(true);
    expect(sale.items).toEqual([]);
  });

  it.each<[string, SaleItemChangeErrorCode, () => unknown]>([
    [
      'an invalid quantity',
      SaleItemChangeErrorCode.INVALID_QUANTITY,
      () =>
        addition.addSaleItem(
          saleWith(),
          { saleItemId: 'ITEM-1', quantity: 0 },
          milk,
          stockOf('MILK'),
        ),
    ],
    [
      'a sale past checkout',
      SaleItemChangeErrorCode.SALE_NOT_OPEN,
      () =>
        addition.addSaleItem(
          saleWith([lineOf('ITEM-1', bread, 1)], 'PENDING_PAYMENT'),
          { saleItemId: 'ITEM-2', quantity: 1 },
          milk,
          stockOf('MILK'),
        ),
    ],
    [
      'an inactive product',
      SaleItemChangeErrorCode.PRODUCT_NOT_SELLABLE,
      () =>
        addition.addSaleItem(
          saleWith(),
          { saleItemId: 'ITEM-1', quantity: 1 },
          { ...milk, status: 'INACTIVE' },
          stockOf('MILK'),
        ),
    ],
    [
      'a product in another currency',
      SaleItemChangeErrorCode.CURRENCY_MISMATCH,
      () =>
        addition.addSaleItem(
          saleWith(),
          { saleItemId: 'ITEM-1', quantity: 1 },
          { ...milk, currency: 'USD' },
          stockOf('MILK'),
        ),
    ],
    [
      'stock from another store',
      SaleItemChangeErrorCode.STOCK_MISMATCH,
      () =>
        addition.addSaleItem(
          saleWith(),
          { saleItemId: 'ITEM-1', quantity: 1 },
          milk,
          stockOf('MILK', 20, 0, 'ST-002'),
        ),
    ],
    [
      "another product's stock",
      SaleItemChangeErrorCode.STOCK_MISMATCH,
      () =>
        addition.addSaleItem(
          saleWith(),
          { saleItemId: 'ITEM-1', quantity: 1 },
          milk,
          stockOf('BREAD'),
        ),
    ],
    [
      'a new line reusing a sale item id',
      SaleItemChangeErrorCode.DUPLICATE_SALE_ITEM_ID,
      () =>
        addition.addSaleItem(
          saleWith([lineOf('ITEM-1', bread, 1)]),
          { saleItemId: 'ITEM-1', quantity: 1 },
          milk,
          stockOf('MILK'),
        ),
    ],
  ])('rejects %s', (_case, code, act) => {
    expect(act).toThrow(errorWith(code));
  });

  describe('check order', () => {
    it('checks the request before the sale', () => {
      expect(() =>
        addition.addSaleItem(
          saleWith([lineOf('ITEM-1', bread, 1)], 'COMPLETED'),
          { saleItemId: 'ITEM-2', quantity: -1 },
          milk,
          stockOf('MILK'),
        ),
      ).toThrow(errorWith(SaleItemChangeErrorCode.INVALID_QUANTITY));
    });

    it('checks the product before the stock', () => {
      expect(() =>
        addition.addSaleItem(
          saleWith(),
          { saleItemId: 'ITEM-1', quantity: 1 },
          { ...milk, status: 'ARCHIVED' },
          stockOf('BREAD', 0),
        ),
      ).toThrow(errorWith(SaleItemChangeErrorCode.PRODUCT_NOT_SELLABLE));
    });

    it('checks the line id before the stock quantity', () => {
      expect(() =>
        addition.addSaleItem(
          saleWith([lineOf('ITEM-1', bread, 1)]),
          { saleItemId: 'ITEM-1', quantity: 50 },
          milk,
          stockOf('MILK', 1),
        ),
      ).toThrow(errorWith(SaleItemChangeErrorCode.DUPLICATE_SALE_ITEM_ID));
    });
  });

  it('coffee fixture is sellable', () => {
    expect(productState.canSellProduct(coffee)).toBe(true);
  });
});
