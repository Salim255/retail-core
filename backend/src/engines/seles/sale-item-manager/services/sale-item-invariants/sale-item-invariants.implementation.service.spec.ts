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
import { SaleItemAddition } from '../../types/sale-item-addition.type.js';
import { SaleItemInvariantsServiceImpl } from './sale-item-invariants.implementation.service.js';

describe('SaleItemInvariantsServiceImpl', () => {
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

  describe('validateSaleItemAddition', () => {
    it('accepts a sale item id and a positive quantity', () => {
      expect(() =>
        invariants.validateSaleItemAddition({
          saleItemId: 'ITEM-1',
          quantity: 2,
        }),
      ).not.toThrow();
    });

    it.each([null, undefined, 'ITEM-1', 2])('rejects %p', (request) => {
      expect(() =>
        invariants.validateSaleItemAddition(
          request as unknown as SaleItemAddition,
        ),
      ).toThrow(errorWith(SaleItemChangeErrorCode.INVALID_SALE_ITEM_ADDITION));
    });

    it.each(['', ' ', null, 1])('rejects the sale item id %p', (saleItemId) => {
      expect(() =>
        invariants.validateSaleItemAddition({
          saleItemId,
          quantity: 1,
        } as never),
      ).toThrow(errorWith(SaleItemChangeErrorCode.INVALID_SALE_ITEM_ID));
    });

    it('checks the sale item id before the quantity', () => {
      expect(() =>
        invariants.validateSaleItemAddition({ saleItemId: '', quantity: 0 }),
      ).toThrow(errorWith(SaleItemChangeErrorCode.INVALID_SALE_ITEM_ID));
    });
  });

  describe('validateQuantity', () => {
    it.each([1, 2, 100])('accepts %p', (quantity) => {
      expect(() => invariants.validateQuantity(quantity)).not.toThrow();
    });

    it.each([0, -1, 1.5, Number.NaN, Infinity, '2', null])(
      'rejects %p',
      (quantity) => {
        expect(() => invariants.validateQuantity(quantity as number)).toThrow(
          errorWith(SaleItemChangeErrorCode.INVALID_QUANTITY),
        );
      },
    );
  });

  describe('validateSaleIsOpen', () => {
    it('accepts an open sale', () => {
      expect(() => invariants.validateSaleIsOpen(saleWith())).not.toThrow();
    });

    it.each<SaleStatus>(['PENDING_PAYMENT', 'COMPLETED', 'CANCELLED'])(
      'rejects a %s sale',
      (status) => {
        const items = status === 'CANCELLED' ? [] : [lineOf('ITEM-1', milk, 1)];
        expect(() =>
          invariants.validateSaleIsOpen(saleWith(items, status)),
        ).toThrow(errorWith(SaleItemChangeErrorCode.SALE_NOT_OPEN));
      },
    );

    it('rejects an invalid sale', () => {
      expect(() =>
        invariants.validateSaleIsOpen({ ...saleWith(), currency: 'euro' }),
      ).toThrow(expect.objectContaining({ code: 'INVALID_CURRENCY' }));
    });
  });

  describe('validateSaleItemExists', () => {
    const sale = saleWith([lineOf('ITEM-1', milk, 2)]);

    it('returns the line', () => {
      expect(invariants.validateSaleItemExists(sale, 'ITEM-1')).toEqual(
        lineOf('ITEM-1', milk, 2),
      );
    });

    it('rejects an unknown line', () => {
      expect(() => invariants.validateSaleItemExists(sale, 'ITEM-9')).toThrow(
        errorWith(SaleItemChangeErrorCode.SALE_ITEM_NOT_FOUND),
      );
    });

    it.each(['', ' ', null])('rejects the sale item id %p', (saleItemId) => {
      expect(() =>
        invariants.validateSaleItemExists(
          sale,
          saleItemId as unknown as string,
        ),
      ).toThrow(errorWith(SaleItemChangeErrorCode.INVALID_SALE_ITEM_ID));
    });
  });

  describe('validateSaleItemIdIsUnique', () => {
    it('accepts an unused id and rejects a used one', () => {
      const sale = saleWith([lineOf('ITEM-1', milk, 1)]);
      expect(() =>
        invariants.validateSaleItemIdIsUnique(sale, 'ITEM-2'),
      ).not.toThrow();
      expect(() =>
        invariants.validateSaleItemIdIsUnique(sale, 'ITEM-1'),
      ).toThrow(errorWith(SaleItemChangeErrorCode.DUPLICATE_SALE_ITEM_ID));
    });
  });

  describe('validateSaleHasItems', () => {
    it('accepts a sale with lines and rejects an empty one', () => {
      expect(() =>
        invariants.validateSaleHasItems(saleWith([lineOf('ITEM-1', milk, 1)])),
      ).not.toThrow();
      expect(() => invariants.validateSaleHasItems(saleWith())).toThrow(
        errorWith(SaleItemChangeErrorCode.SALE_HAS_NO_ITEMS),
      );
    });
  });

  describe('validateProductIsSellable', () => {
    it('accepts an ACTIVE product', () => {
      expect(() => invariants.validateProductIsSellable(milk)).not.toThrow();
    });

    it.each(['DRAFT', 'INACTIVE', 'ARCHIVED'] as const)(
      'rejects a %s product',
      (status) => {
        expect(() =>
          invariants.validateProductIsSellable({ ...milk, status }),
        ).toThrow(errorWith(SaleItemChangeErrorCode.PRODUCT_NOT_SELLABLE));
      },
    );

    it('rejects an invalid product', () => {
      expect(() =>
        invariants.validateProductIsSellable({ ...milk, name: '' }),
      ).toThrow(expect.objectContaining({ code: 'INVALID_NAME' }));
    });
  });

  describe('validateProductCurrency', () => {
    it('accepts the sale currency and rejects another', () => {
      expect(() =>
        invariants.validateProductCurrency(saleWith(), milk),
      ).not.toThrow();
      expect(() =>
        invariants.validateProductCurrency(saleWith(), {
          ...milk,
          currency: 'USD',
        }),
      ).toThrow(errorWith(SaleItemChangeErrorCode.CURRENCY_MISMATCH));
    });
  });

  describe('validateStockMatches', () => {
    it("accepts the product's stock at the sale's location", () => {
      expect(() =>
        invariants.validateStockMatches(stockOf('MILK'), 'MILK', 'ST-001'),
      ).not.toThrow();
    });

    it.each<[string, StockState]>([
      ['another product', stockOf('BREAD')],
      ['another location', stockOf('MILK', 20, 0, 'ST-002')],
    ])('rejects the stock of %s', (_case, stock) => {
      expect(() =>
        invariants.validateStockMatches(stock, 'MILK', 'ST-001'),
      ).toThrow(errorWith(SaleItemChangeErrorCode.STOCK_MISMATCH));
    });

    it('rejects an invalid stock state', () => {
      expect(() =>
        invariants.validateStockMatches(
          stockOf('MILK', 1, 5),
          'MILK',
          'ST-001',
        ),
      ).toThrow(expect.objectContaining({ name: 'InvalidStockStateError' }));
    });
  });

  describe('validateStockIsSufficient', () => {
    it('accepts a quantity up to the available stock (physical - reserved)', () => {
      expect(() =>
        invariants.validateStockIsSufficient(stockOf('MILK', 10, 4), 6),
      ).not.toThrow();
    });

    it('rejects a quantity above the available stock', () => {
      expect(() =>
        invariants.validateStockIsSufficient(stockOf('MILK', 10, 4), 7),
      ).toThrow(errorWith(SaleItemChangeErrorCode.INSUFFICIENT_STOCK));
    });
  });

  it('has valid fixtures', () => {
    [milk, bread, coffee].forEach((item) =>
      productState.validateProductState(item),
    );
    expect(transition).toBeDefined();
  });
});
