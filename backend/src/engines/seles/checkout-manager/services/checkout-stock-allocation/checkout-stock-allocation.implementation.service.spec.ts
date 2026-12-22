import { StockState } from '../../../../inventory/inventory-stock-state/types/stock-state.type.js';
import { ProductState } from '../../../../product-catalog/product-state/types/product-state.type.js';
import { SaleItemState } from '../../../sale-state/types/sale-item-state.type.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleStatus } from '../../../sale-state/types/sale-status.type.js';
import { CheckoutPreparationRequest } from '../../types/checkout-preparation-request.type.js';
import { CheckoutErrorCode } from '../../types/checkout-error-code.enum.js';
import { StockStateErrorCode } from '../../../../inventory/inventory-stock-state/types/stock-state-error-code.enum.js';
import { ReservationStatus } from '../../../../inventory/inventory-reservation/types/reservation-status.enum.js';
import { SaleStateInvariantsServiceImpl } from '../../../sale-state/services/sale-state-invariants/sale-state-invariants.implementation.service.js';
import { SaleStateCreationServiceImpl } from '../../../sale-state/services/sale-state-creation/sale-state-creation.implementation.service.js';
import { SaleStateIdentityServiceImpl } from '../../../sale-state/services/sale-state-identity/sale-state-identity.implementation.service.js';
import { SaleStateTotalsServiceImpl } from '../../../sale-state/services/sale-state-totals/sale-state-totals.implementation.service.js';
import { SaleStateTransitionServiceImpl } from '../../../sale-state/services/sale-state-transition/sale-state-transition.implementation.service.js';
import { SaleStateServiceImpl } from '../../../sale-state/services/sale-state.implementation.service.js';
import { SaleLifecycleInvariantsServiceImpl } from '../../../sale-lifecycle-manager/services/sale-lifecycle-invariants/sale-lifecycle-invariants.implementation.service.js';
import { SaleLifecycleTransitionServiceImpl } from '../../../sale-lifecycle-manager/services/sale-lifecycle-transition/sale-lifecycle-transition.implementation.service.js';
import { SaleLifecyclePendingPaymentServiceImpl } from '../../../sale-lifecycle-manager/services/sale-lifecycle-pending-payment/sale-lifecycle-pending-payment.implementation.service.js';
import { SaleLifecycleReopeningServiceImpl } from '../../../sale-lifecycle-manager/services/sale-lifecycle-reopening/sale-lifecycle-reopening.implementation.service.js';
import { SaleLifecycleCompletionServiceImpl } from '../../../sale-lifecycle-manager/services/sale-lifecycle-completion/sale-lifecycle-completion.implementation.service.js';
import { SaleLifecycleCancellationServiceImpl } from '../../../sale-lifecycle-manager/services/sale-lifecycle-cancellation/sale-lifecycle-cancellation.implementation.service.js';
import { SaleLifecycleEligibilityServiceImpl } from '../../../sale-lifecycle-manager/services/sale-lifecycle-eligibility/sale-lifecycle-eligibility.implementation.service.js';
import { SaleLifecycleManagerServiceImpl } from '../../../sale-lifecycle-manager/services/sale-lifecycle-manager.implementation.service.js';
import { ProductStateInvariantsServiceImpl } from '../../../../product-catalog/product-state/services/product-state-invariants/product-state-invariants.implementation.service.js';
import { ProductStateCreationServiceImpl } from '../../../../product-catalog/product-state/services/product-state-creation/product-state-creation.implementation.service.js';
import { ProductStateIdentityServiceImpl } from '../../../../product-catalog/product-state/services/product-state-identity/product-state-identity.implementation.service.js';
import { ProductStateCapabilitiesServiceImpl } from '../../../../product-catalog/product-state/services/product-state-capabilities/product-state-capabilities.implementation.service.js';
import { ProductStateServiceImpl } from '../../../../product-catalog/product-state/services/product-state.implementation.service.js';
import { StockStateInvariantsServiceImpl } from '../../../../inventory/inventory-stock-state/services/stock-state-invariants/stock-state-invariants.implementation.service.js';
import { StockStateCreationServiceImpl } from '../../../../inventory/inventory-stock-state/services/stock-state-creation/stock-state-creation.implementation.service.js';
import { StockStateDerivedPropertiesServiceImpl } from '../../../../inventory/inventory-stock-state/services/stock-state-derived-properties/stock-state-derived-properties.implementation.service.js';
import { StockStateTransitionServiceImpl } from '../../../../inventory/inventory-stock-state/services/stock-state-transition/stock-state-transition.implementation.service.js';
import { InventoryStockStateServiceImpl } from '../../../../inventory/inventory-stock-state/services/inventory-stock-state.implementation.service.js';
import { AvailableQuantityCalculationServiceImpl } from '../../../../inventory/inventory-availability/services/available-quantity-calculation/available-quantity-calculation.implementation.service.js';
import { RequestedQuantityValidationServiceImpl } from '../../../../inventory/inventory-availability/services/requested-quantity-validation/requested-quantity-validation.implementation.service.js';
import { StockAvailabilityCheckServiceImpl } from '../../../../inventory/inventory-availability/services/stock-availability-check/stock-availability-check.implementation.service.js';
import { InventoryAvailabilityServiceImpl } from '../../../../inventory/inventory-availability/services/inventory-availability.implementation.service.js';
import { ReservationValidationServiceImpl } from '../../../../inventory/inventory-reservation/services/reservation-validation/reservation-validation.implementation.service.js';
import { StockReservationServiceImpl } from '../../../../inventory/inventory-reservation/services/stock-reservation/stock-reservation.implementation.service.js';
import { ReservationReleaseServiceImpl } from '../../../../inventory/inventory-reservation/services/reservation-release/reservation-release.implementation.service.js';
import { ReservationFulfillmentServiceImpl } from '../../../../inventory/inventory-reservation/services/reservation-fulfillment/reservation-fulfillment.implementation.service.js';
import { InventoryReservationServiceImpl } from '../../../../inventory/inventory-reservation/services/inventory-reservation.implementation.service.js';
import { CheckoutStateInvariantsServiceImpl } from '../checkout-state-invariants/checkout-state-invariants.implementation.service.js';
import { CheckoutInvariantsServiceImpl } from '../checkout-invariants/checkout-invariants.implementation.service.js';
import { CheckoutStockAllocationServiceImpl } from './checkout-stock-allocation.implementation.service.js';

describe('CheckoutStockAllocationServiceImpl', () => {
  // Sale State
  const saleInvariants = new SaleStateInvariantsServiceImpl();
  const saleState = new SaleStateServiceImpl(
    saleInvariants,
    new SaleStateCreationServiceImpl(saleInvariants),
    new SaleStateIdentityServiceImpl(saleInvariants),
    new SaleStateTotalsServiceImpl(saleInvariants),
  );
  // Sale Lifecycle Manager
  const lifecycleInvariants = new SaleLifecycleInvariantsServiceImpl(saleState);
  const lifecycleTransition = new SaleLifecycleTransitionServiceImpl(
    lifecycleInvariants,
    new SaleStateTransitionServiceImpl(saleInvariants),
  );
  const saleLifecycle = new SaleLifecycleManagerServiceImpl(
    new SaleLifecyclePendingPaymentServiceImpl(
      lifecycleInvariants,
      lifecycleTransition,
    ),
    new SaleLifecycleReopeningServiceImpl(lifecycleTransition),
    new SaleLifecycleCompletionServiceImpl(lifecycleTransition),
    new SaleLifecycleCancellationServiceImpl(lifecycleTransition),
    new SaleLifecycleEligibilityServiceImpl(lifecycleInvariants),
  );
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
  const stockCreation = new StockStateCreationServiceImpl(stockInvariants);
  const stockState = new InventoryStockStateServiceImpl(
    stockInvariants,
    stockCreation,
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
  // Checkout
  const checkoutStateInvariants = new CheckoutStateInvariantsServiceImpl();
  const invariants = new CheckoutInvariantsServiceImpl(
    saleLifecycle,
    checkoutStateInvariants,
    productState,
    stockState,
    availability,
  );
  const stockTransition = new StockStateTransitionServiceImpl(
    stockInvariants,
    stockCreation,
  );
  const reservationValidation = new ReservationValidationServiceImpl();
  const inventoryReservation = new InventoryReservationServiceImpl(
    new StockReservationServiceImpl(
      reservationValidation,
      availability,
      stockTransition,
    ),
    new ReservationReleaseServiceImpl(
      reservationValidation,
      stockState,
      stockTransition,
    ),
    new ReservationFulfillmentServiceImpl(
      reservationValidation,
      stockState,
      stockTransition,
    ),
  );
  const stockAllocation = new CheckoutStockAllocationServiceImpl(
    invariants,
    inventoryReservation,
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
  /** Stock of a product at a location (ST-001 unless given). */
  const stockOf = (
    productId: string,
    physicalQuantity: number,
    reservedQuantity: number,
    locationId = 'ST-001',
  ): StockState =>
    Object.freeze({
      productId,
      locationId,
      physicalQuantity,
      reservedQuantity,
    });
  /** Milk 100/20, bread 50/10, coffee 30/5 (physical/reserved) at ST-001. */
  const stocks = [
    stockOf('MILK', 100, 20),
    stockOf('BREAD', 50, 10),
    stockOf('COFFEE', 30, 5),
  ];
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
  /** Milk 2 x 1.50, bread 3 x 1.20, coffee 1 x 5.50 = EUR 12.10. */
  const basket = [
    lineOf('ITEM-1', milk, 2),
    lineOf('ITEM-2', bread, 3),
    lineOf('ITEM-3', coffee, 1),
  ];
  const saleWith = (
    items: readonly SaleItemState[] = basket,
    status: SaleStatus = 'OPEN',
  ): SaleState =>
    Object.freeze({
      saleId: 'SAL-001',
      locationId: 'ST-001',
      cashierId: 'CSH-001',
      currency: 'EUR',
      customerId: null,
      status,
      items: Object.freeze([...items]),
    });
  const sale = saleWith();
  const request: CheckoutPreparationRequest = Object.freeze({
    checkoutId: 'CHK-001',
    reservations: Object.freeze([
      Object.freeze({ saleItemId: 'ITEM-1', reservationId: 'RES-001' }),
      Object.freeze({ saleItemId: 'ITEM-2', reservationId: 'RES-002' }),
      Object.freeze({ saleItemId: 'ITEM-3', reservationId: 'RES-003' }),
    ]),
  });
  const errorWith = (code: string) => expect.objectContaining({ code });

  it('reserves every line: reserved rises, physical unchanged', () => {
    const allocation = stockAllocation.allocateStock(
      sale,
      request.reservations,
      stocks,
    );
    expect(allocation.stocks).toEqual([
      stockOf('MILK', 100, 22),
      stockOf('BREAD', 50, 13),
      stockOf('COFFEE', 30, 6),
    ]);
    expect(
      allocation.stocks.map((stock) => stockState.getAvailableQuantity(stock)),
    ).toEqual([78, 37, 24]);
  });

  it('creates one ACTIVE reservation per line with its assigned id', () => {
    const allocation = stockAllocation.allocateStock(
      sale,
      request.reservations,
      stocks,
    );
    expect(allocation.reservations).toEqual([
      {
        reservationId: 'RES-001',
        productId: 'MILK',
        locationId: 'ST-001',
        quantity: 2,
        status: ReservationStatus.ACTIVE,
      },
      {
        reservationId: 'RES-002',
        productId: 'BREAD',
        locationId: 'ST-001',
        quantity: 3,
        status: ReservationStatus.ACTIVE,
      },
      {
        reservationId: 'RES-003',
        productId: 'COFFEE',
        locationId: 'ST-001',
        quantity: 1,
        status: ReservationStatus.ACTIVE,
      },
    ]);
  });

  it('follows the line order, whatever the order of the inputs', () => {
    const allocation = stockAllocation.allocateStock(
      sale,
      [...request.reservations].reverse(),
      [...stocks].reverse(),
    );
    expect(allocation.reservations.map((entry) => entry.reservationId)).toEqual(
      ['RES-001', 'RES-002', 'RES-003'],
    );
  });

  it('rechecks stock: availability seen when adding may be gone (A adds 4, B buys 3)', () => {
    const customerA = saleWith([lineOf('ITEM-1', milk, 4)]);
    const afterCustomerB = [stockOf('MILK', 2, 0)];
    expect(() =>
      stockAllocation.allocateStock(
        customerA,
        [request.reservations[0]],
        afterCustomerB,
      ),
    ).toThrow(errorWith(CheckoutErrorCode.INSUFFICIENT_STOCK));
  });

  it('allows reserving exactly the available quantity', () => {
    const allocation = stockAllocation.allocateStock(
      saleWith([lineOf('ITEM-1', milk, 2)]),
      [request.reservations[0]],
      [stockOf('MILK', 5, 3)],
    );
    expect(allocation.stocks[0]).toEqual(stockOf('MILK', 5, 5));
  });

  it('checks every line before reserving any', () => {
    expect(() =>
      stockAllocation.allocateStock(sale, request.reservations, [
        stocks[0],
        stocks[1],
        stockOf('COFFEE', 5, 5),
      ]),
    ).toThrow(errorWith(CheckoutErrorCode.INSUFFICIENT_STOCK));
    expect(stocks[0]).toEqual(stockOf('MILK', 100, 20));
  });

  it('uses only stock at the sale location', () => {
    expect(() =>
      stockAllocation.allocateStock(sale, request.reservations, [
        stocks[0],
        stocks[1],
        stockOf('COFFEE', 30, 5, 'ST-002'),
      ]),
    ).toThrow(errorWith(CheckoutErrorCode.STOCK_NOT_PROVIDED));
  });

  it('rejects an invalid stock list or stock state', () => {
    expect(() =>
      stockAllocation.allocateStock(sale, request.reservations, null as never),
    ).toThrow(errorWith(CheckoutErrorCode.INVALID_STOCK_COLLECTION));
    expect(() =>
      stockAllocation.allocateStock(sale, request.reservations, [
        stockOf('MILK', -1, 0),
        stocks[1],
        stocks[2],
      ]),
    ).toThrow(errorWith(StockStateErrorCode.INVALID_PHYSICAL_QUANTITY));
  });

  it('returns frozen results and leaves the stock states untouched', () => {
    const allocation = stockAllocation.allocateStock(
      sale,
      request.reservations,
      stocks,
    );
    expect(Object.isFrozen(allocation)).toBe(true);
    expect(Object.isFrozen(allocation.stocks)).toBe(true);
    expect(Object.isFrozen(allocation.reservations)).toBe(true);
    expect(stocks).toEqual([
      stockOf('MILK', 100, 20),
      stockOf('BREAD', 50, 10),
      stockOf('COFFEE', 30, 5),
    ]);
  });
});
