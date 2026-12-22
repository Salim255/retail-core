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
import { SaleItemClearingServiceImpl } from './sale-item-clearing.implementation.service.js';

describe('SaleItemClearingServiceImpl', () => {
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
  const clearing = new SaleItemClearingServiceImpl(invariants, transition);
  const lines = [
    lineOf('ITEM-1', milk, 2),
    lineOf('ITEM-2', bread, 3),
    lineOf('ITEM-3', coffee, 1),
  ];

  it('removes every line without cancelling the sale', () => {
    const basket = saleWith(lines, 'OPEN', 'CUS-001');
    const result = clearing.clearSaleItems(basket);
    expect(result.state).toEqual({ ...basket, items: [] });
    expect(result.state.status).toBe('OPEN');
    expect(result.state.customerId).toBe('CUS-001');
    expect(result.removedItems).toEqual(lines);
    expect(saleState.calculateSaleTotal(result.state)).toBe(0);
  });

  it('rejects a sale that has no lines', () => {
    expect(() => clearing.clearSaleItems(saleWith())).toThrow(
      errorWith(SaleItemChangeErrorCode.SALE_HAS_NO_ITEMS),
    );
  });

  it.each<SaleStatus>(['PENDING_PAYMENT', 'COMPLETED'])(
    'rejects a %s sale',
    (status) => {
      expect(() => clearing.clearSaleItems(saleWith(lines, status))).toThrow(
        errorWith(SaleItemChangeErrorCode.SALE_NOT_OPEN),
      );
    },
  );

  it('checks the sale before its lines', () => {
    expect(() => clearing.clearSaleItems(saleWith([], 'CANCELLED'))).toThrow(
      errorWith(SaleItemChangeErrorCode.SALE_NOT_OPEN),
    );
  });

  it('returns frozen and leaves the given sale untouched', () => {
    const basket = saleWith(lines);
    const result = clearing.clearSaleItems(basket);
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.removedItems)).toBe(true);
    expect(basket.items).toHaveLength(3);
  });

  it('fixtures are valid', () => {
    expect(productState.canSellProduct(milk)).toBe(true);
    expect(availability.hasAvailableStock(stockOf('MILK'))).toBe(true);
  });
});
