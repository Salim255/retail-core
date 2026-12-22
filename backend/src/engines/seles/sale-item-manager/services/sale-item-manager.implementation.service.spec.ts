import { AvailableQuantityCalculationServiceImpl } from '../../../inventory/inventory-availability/services/available-quantity-calculation/available-quantity-calculation.implementation.service.js';
import { InventoryAvailabilityServiceImpl } from '../../../inventory/inventory-availability/services/inventory-availability.implementation.service.js';
import { RequestedQuantityValidationServiceImpl } from '../../../inventory/inventory-availability/services/requested-quantity-validation/requested-quantity-validation.implementation.service.js';
import { StockAvailabilityCheckServiceImpl } from '../../../inventory/inventory-availability/services/stock-availability-check/stock-availability-check.implementation.service.js';
import { InventoryStockStateServiceImpl } from '../../../inventory/inventory-stock-state/services/inventory-stock-state.implementation.service.js';
import { StockStateCreationServiceImpl } from '../../../inventory/inventory-stock-state/services/stock-state-creation/stock-state-creation.implementation.service.js';
import { StockStateDerivedPropertiesServiceImpl } from '../../../inventory/inventory-stock-state/services/stock-state-derived-properties/stock-state-derived-properties.implementation.service.js';
import { StockStateInvariantsServiceImpl } from '../../../inventory/inventory-stock-state/services/stock-state-invariants/stock-state-invariants.implementation.service.js';
import { StockState } from '../../../inventory/inventory-stock-state/types/stock-state.type.js';
import { ProductStateCapabilitiesServiceImpl } from '../../../product-catalog/product-state/services/product-state-capabilities/product-state-capabilities.implementation.service.js';
import { ProductStateCreationServiceImpl } from '../../../product-catalog/product-state/services/product-state-creation/product-state-creation.implementation.service.js';
import { ProductStateIdentityServiceImpl } from '../../../product-catalog/product-state/services/product-state-identity/product-state-identity.implementation.service.js';
import { ProductStateInvariantsServiceImpl } from '../../../product-catalog/product-state/services/product-state-invariants/product-state-invariants.implementation.service.js';
import { ProductStateServiceImpl } from '../../../product-catalog/product-state/services/product-state.implementation.service.js';
import { ProductState } from '../../../product-catalog/product-state/types/product-state.type.js';
import { SaleStateCreationServiceImpl } from '../../../seles/sale-state/services/sale-state-creation/sale-state-creation.implementation.service.js';
import { SaleStateIdentityServiceImpl } from '../../../seles/sale-state/services/sale-state-identity/sale-state-identity.implementation.service.js';
import { SaleStateInvariantsServiceImpl } from '../../../seles/sale-state/services/sale-state-invariants/sale-state-invariants.implementation.service.js';
import { SaleStateTotalsServiceImpl } from '../../../seles/sale-state/services/sale-state-totals/sale-state-totals.implementation.service.js';
import { SaleStateTransitionServiceImpl } from '../../../seles/sale-state/services/sale-state-transition/sale-state-transition.implementation.service.js';
import { SaleStateServiceImpl } from '../../../seles/sale-state/services/sale-state.implementation.service.js';
import { SaleItemState } from '../../../seles/sale-state/types/sale-item-state.type.js';
import { SaleState } from '../../../seles/sale-state/types/sale-state.type.js';
import { SaleStatus } from '../../../seles/sale-state/types/sale-status.type.js';
import { SaleItemChangeErrorCode } from '../types/sale-item-change-error-code.enum.js';
import { SaleItemAdditionServiceImpl } from './sale-item-addition/sale-item-addition.implementation.service.js';
import { SaleItemClearingServiceImpl } from './sale-item-clearing/sale-item-clearing.implementation.service.js';
import { SaleItemInvariantsServiceImpl } from './sale-item-invariants/sale-item-invariants.implementation.service.js';
import { SaleItemManagerServiceImpl } from './sale-item-manager.implementation.service.js';
import { SaleItemQuantityUpdateServiceImpl } from './sale-item-quantity-update/sale-item-quantity-update.implementation.service.js';
import { SaleItemRemovalServiceImpl } from './sale-item-removal/sale-item-removal.implementation.service.js';

describe('SaleItemManagerServiceImpl', () => {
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
  const manager = new SaleItemManagerServiceImpl(
    new SaleItemAdditionServiceImpl(invariants, transition),
    new SaleItemQuantityUpdateServiceImpl(invariants, transition),
    new SaleItemRemovalServiceImpl(invariants, transition),
    new SaleItemClearingServiceImpl(invariants, transition),
  );

  it('a customer checks out milk, bread and coffee: EUR 12.10', () => {
    // Initial sale: SAL-001, OPEN, empty, EUR 0.00.
    const empty = saleState.createSaleState({
      saleId: 'SAL-001',
      locationId: 'ST-001',
      cashierId: 'CSH-001',
      currency: 'EUR',
    });
    expect(saleState.calculateSaleTotal(empty)).toBe(0);

    // The cashier scans the products.
    let sale = manager.addSaleItem(
      empty,
      { saleItemId: 'ITEM-1', quantity: 1 },
      milk,
      stockOf('MILK'),
    ).state;
    sale = manager.addSaleItem(
      sale,
      { saleItemId: 'ITEM-2', quantity: 1 },
      milk,
      stockOf('MILK'),
    ).state; // second milk: same line, now 2
    sale = manager.addSaleItem(
      sale,
      { saleItemId: 'ITEM-3', quantity: 3 },
      bread,
      stockOf('BREAD'),
    ).state;
    sale = manager.addSaleItem(
      sale,
      { saleItemId: 'ITEM-4', quantity: 1 },
      coffee,
      stockOf('COFFEE'),
    ).state;

    expect(saleState.calculateSaleItemTotals(sale)).toEqual([
      expect.objectContaining({
        productName: 'Milk',
        quantity: 2,
        unitPrice: 1.5,
        itemTotal: 3,
      }),
      expect.objectContaining({
        productName: 'Bread',
        quantity: 3,
        unitPrice: 1.2,
        itemTotal: 3.6,
      }),
      expect.objectContaining({
        productName: 'Coffee',
        quantity: 1,
        unitPrice: 5.5,
        itemTotal: 5.5,
      }),
    ]);
    expect(saleState.calculateSaleTotal(sale)).toBe(12.1);
    expect(sale.status).toBe('OPEN');
  });

  it('modifies, removes and clears purchase lines', () => {
    let sale = saleWith([
      lineOf('ITEM-1', milk, 2),
      lineOf('ITEM-2', bread, 3),
      lineOf('ITEM-3', coffee, 1),
    ]);
    sale = manager.updateSaleItemQuantity(
      sale,
      'ITEM-2',
      1,
      stockOf('BREAD'),
    ).state;
    expect(saleState.calculateSaleTotal(sale)).toBe(9.7);

    sale = manager.removeSaleItem(sale, 'ITEM-3').state;
    expect(saleState.calculateSaleTotal(sale)).toBe(4.2);

    const cleared = manager.clearSaleItems(sale);
    expect(cleared.state).toMatchObject({
      saleId: 'SAL-001',
      status: 'OPEN',
      items: [],
    });
    expect(cleared.removedItems.map((item) => item.productId)).toEqual([
      'MILK',
      'BREAD',
    ]);
  });

  it('no longer changes lines once the sale is past checkout', () => {
    const pending = transition.transitionSaleState(
      saleWith([lineOf('ITEM-1', milk, 2)]),
      {
        currency: 'EUR',
        customerId: null,
        status: 'PENDING_PAYMENT',
        items: [lineOf('ITEM-1', milk, 2)],
      },
    );
    expect(() =>
      manager.addSaleItem(
        pending,
        { saleItemId: 'ITEM-2', quantity: 1 },
        bread,
        stockOf('BREAD'),
      ),
    ).toThrow(errorWith(SaleItemChangeErrorCode.SALE_NOT_OPEN));
    expect(() => manager.clearSaleItems(pending)).toThrow(
      errorWith(SaleItemChangeErrorCode.SALE_NOT_OPEN),
    );
  });
});
