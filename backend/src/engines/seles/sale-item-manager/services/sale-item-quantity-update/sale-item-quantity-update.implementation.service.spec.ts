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
import { SaleItemQuantityUpdateServiceImpl } from './sale-item-quantity-update.implementation.service.js';

describe('SaleItemQuantityUpdateServiceImpl', () => {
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
  const update = new SaleItemQuantityUpdateServiceImpl(invariants, transition);
  const basket = saleWith([
    lineOf('ITEM-1', milk, 2),
    lineOf('ITEM-2', bread, 3),
  ]);

  it('lowers a quantity', () => {
    const result = update.updateSaleItemQuantity(
      basket,
      'ITEM-2',
      1,
      stockOf('BREAD'),
    );
    expect(result.state.items).toEqual([
      lineOf('ITEM-1', milk, 2),
      lineOf('ITEM-2', bread, 1),
    ]);
    expect(result).toMatchObject({
      saleItemId: 'ITEM-2',
      productId: 'BREAD',
      previousQuantity: 3,
      quantity: 1,
    });
  });

  it('raises a quantity covered by stock', () => {
    expect(
      update.updateSaleItemQuantity(basket, 'ITEM-1', 5, stockOf('MILK', 5))
        .quantity,
    ).toBe(5);
  });

  it('rejects raising a quantity beyond the available stock', () => {
    expect(() =>
      update.updateSaleItemQuantity(basket, 'ITEM-1', 6, stockOf('MILK', 5)),
    ).toThrow(errorWith(SaleItemChangeErrorCode.INSUFFICIENT_STOCK));
  });

  it('allows lowering a quantity even when stock has since dropped', () => {
    expect(
      update.updateSaleItemQuantity(basket, 'ITEM-2', 2, stockOf('BREAD', 0))
        .quantity,
    ).toBe(2);
  });

  it('keeps the captured name, SKU and unit price', () => {
    const result = update.updateSaleItemQuantity(
      basket,
      'ITEM-1',
      4,
      stockOf('MILK'),
    );
    expect(result.state.items[0]).toEqual(lineOf('ITEM-1', milk, 4));
  });

  it.each([0, -1, 1.5])(
    'rejects the quantity %p (remove the line instead)',
    (quantity) => {
      expect(() =>
        update.updateSaleItemQuantity(
          basket,
          'ITEM-1',
          quantity,
          stockOf('MILK'),
        ),
      ).toThrow(errorWith(SaleItemChangeErrorCode.INVALID_QUANTITY));
    },
  );

  it('rejects an unknown line', () => {
    expect(() =>
      update.updateSaleItemQuantity(basket, 'ITEM-9', 1, stockOf('MILK')),
    ).toThrow(errorWith(SaleItemChangeErrorCode.SALE_ITEM_NOT_FOUND));
  });

  it("rejects stock that is not the line's product at the sale's store", () => {
    expect(() =>
      update.updateSaleItemQuantity(basket, 'ITEM-1', 1, stockOf('BREAD')),
    ).toThrow(errorWith(SaleItemChangeErrorCode.STOCK_MISMATCH));
    expect(() =>
      update.updateSaleItemQuantity(
        basket,
        'ITEM-1',
        1,
        stockOf('MILK', 20, 0, 'ST-002'),
      ),
    ).toThrow(errorWith(SaleItemChangeErrorCode.STOCK_MISMATCH));
  });

  it.each<SaleStatus>(['PENDING_PAYMENT', 'COMPLETED'])(
    'rejects a %s sale',
    (status) => {
      expect(() =>
        update.updateSaleItemQuantity(
          saleWith([lineOf('ITEM-1', milk, 2)], status),
          'ITEM-1',
          1,
          stockOf('MILK'),
        ),
      ).toThrow(errorWith(SaleItemChangeErrorCode.SALE_NOT_OPEN));
    },
  );

  it('checks the quantity, then the sale, then the line', () => {
    expect(() =>
      update.updateSaleItemQuantity(
        saleWith([], 'CANCELLED'),
        'ITEM-9',
        0,
        stockOf('MILK'),
      ),
    ).toThrow(errorWith(SaleItemChangeErrorCode.INVALID_QUANTITY));
    expect(() =>
      update.updateSaleItemQuantity(
        saleWith([], 'CANCELLED'),
        'ITEM-9',
        1,
        stockOf('MILK'),
      ),
    ).toThrow(errorWith(SaleItemChangeErrorCode.SALE_NOT_OPEN));
  });

  it('returns frozen and leaves the given sale untouched', () => {
    const result = update.updateSaleItemQuantity(
      basket,
      'ITEM-1',
      1,
      stockOf('MILK'),
    );
    expect(Object.isFrozen(result)).toBe(true);
    expect(basket.items[0].quantity).toBe(2);
  });

  it('fixtures are valid', () => {
    expect(productState.canSellProduct(coffee)).toBe(true);
    expect(saleState.countSaleUnits(basket)).toBe(5);
  });
});
