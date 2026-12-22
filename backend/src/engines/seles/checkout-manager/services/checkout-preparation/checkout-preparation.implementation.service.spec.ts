import { StockState } from '../../../../inventory/inventory-stock-state/types/stock-state.type.js';
import { ProductState } from '../../../../product-catalog/product-state/types/product-state.type.js';
import { SaleItemState } from '../../../sale-state/types/sale-item-state.type.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleStatus } from '../../../sale-state/types/sale-status.type.js';
import { CheckoutPreparationRequest } from '../../types/checkout-preparation-request.type.js';
import { CheckoutState } from '../../types/checkout-state.type.js';
import { CheckoutErrorCode } from '../../types/checkout-error-code.enum.js';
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
import { SalePricingInvariantsServiceImpl } from '../../../sale-pricing-calculator/services/sale-pricing-invariants/sale-pricing-invariants.implementation.service.js';
import { SalePricingLineTotalServiceImpl } from '../../../sale-pricing-calculator/services/sale-pricing-line-total/sale-pricing-line-total.implementation.service.js';
import { SalePricingSaleTotalServiceImpl } from '../../../sale-pricing-calculator/services/sale-pricing-sale-total/sale-pricing-sale-total.implementation.service.js';
import { SalePricingTotalQuantityServiceImpl } from '../../../sale-pricing-calculator/services/sale-pricing-total-quantity/sale-pricing-total-quantity.implementation.service.js';
import { SalePricingDistinctProductsServiceImpl } from '../../../sale-pricing-calculator/services/sale-pricing-distinct-products/sale-pricing-distinct-products.implementation.service.js';
import { SalePricingSummaryServiceImpl } from '../../../sale-pricing-calculator/services/sale-pricing-summary/sale-pricing-summary.implementation.service.js';
import { SalePricingCalculatorServiceImpl } from '../../../sale-pricing-calculator/services/sale-pricing-calculator.implementation.service.js';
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
import { CheckoutStateCreationServiceImpl } from '../checkout-state-creation/checkout-state-creation.implementation.service.js';
import { CheckoutInvariantsServiceImpl } from '../checkout-invariants/checkout-invariants.implementation.service.js';
import { CheckoutProductRevalidationServiceImpl } from '../checkout-product-revalidation/checkout-product-revalidation.implementation.service.js';
import { CheckoutStockAllocationServiceImpl } from '../checkout-stock-allocation/checkout-stock-allocation.implementation.service.js';
import { CheckoutPreparationServiceImpl } from './checkout-preparation.implementation.service.js';

describe('CheckoutPreparationServiceImpl', () => {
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
  const productRevalidation = new CheckoutProductRevalidationServiceImpl(
    invariants,
  );
  // Sale Pricing Calculator
  const pricingInvariants = new SalePricingInvariantsServiceImpl(saleState);
  const salePricing = new SalePricingCalculatorServiceImpl(
    new SalePricingLineTotalServiceImpl(pricingInvariants),
    new SalePricingSaleTotalServiceImpl(pricingInvariants),
    new SalePricingTotalQuantityServiceImpl(pricingInvariants),
    new SalePricingDistinctProductsServiceImpl(pricingInvariants),
    new SalePricingSummaryServiceImpl(pricingInvariants),
  );
  const preparation = new CheckoutPreparationServiceImpl(
    invariants,
    productRevalidation,
    stockAllocation,
    salePricing,
    saleLifecycle,
    new CheckoutStateCreationServiceImpl(checkoutStateInvariants),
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
  const products = [milk, bread, coffee];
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
  /** An earlier checkout attempt (another sale, completed, unless changed). */
  const checkoutOf = (changes: Partial<CheckoutState> = {}): CheckoutState =>
    Object.freeze({
      checkoutId: 'CHK-000',
      saleId: 'SAL-000',
      locationId: 'ST-001',
      currency: 'EUR',
      requiredAmount: 300,
      status: 'COMPLETED',
      reservations: [
        {
          reservationId: 'RES-000',
          saleItemId: 'ITEM-0',
          productId: 'MILK',
          locationId: 'ST-001',
          quantity: 2,
        },
      ],
      ...changes,
    });
  const errorWith = (code: string) => expect.objectContaining({ code });

  const prepare = (
    overrides: {
      sale?: SaleState;
      request?: CheckoutPreparationRequest;
      products?: readonly ProductState[];
      stocks?: readonly StockState[];
      existing?: readonly CheckoutState[];
    } = {},
  ) =>
    preparation.prepareCheckout(
      overrides.sale ?? sale,
      overrides.request ?? request,
      overrides.products ?? products,
      overrides.stocks ?? stocks,
      overrides.existing ?? [],
    );

  describe('SAL-001: milk 2, bread 3, coffee 1 = EUR 12.10', () => {
    it('locks the sale: PENDING_PAYMENT, items and prices unchanged', () => {
      expect(prepare().sale).toEqual({ ...sale, status: 'PENDING_PAYMENT' });
    });

    it('records checkout CHK-001: PREPARED, 1210 cents, RES-001..003', () => {
      expect(prepare().checkout).toEqual({
        checkoutId: 'CHK-001',
        saleId: 'SAL-001',
        locationId: 'ST-001',
        currency: 'EUR',
        requiredAmount: 1210,
        status: 'PREPARED',
        reservations: [
          {
            reservationId: 'RES-001',
            saleItemId: 'ITEM-1',
            productId: 'MILK',
            locationId: 'ST-001',
            quantity: 2,
          },
          {
            reservationId: 'RES-002',
            saleItemId: 'ITEM-2',
            productId: 'BREAD',
            locationId: 'ST-001',
            quantity: 3,
          },
          {
            reservationId: 'RES-003',
            saleItemId: 'ITEM-3',
            productId: 'COFFEE',
            locationId: 'ST-001',
            quantity: 1,
          },
        ],
      });
    });

    it('reserves the stock: milk 100/22, bread 50/13, coffee 30/6', () => {
      const result = prepare();
      expect(result.stocks).toEqual([
        stockOf('MILK', 100, 22),
        stockOf('BREAD', 50, 13),
        stockOf('COFFEE', 30, 6),
      ]);
      expect(
        result.reservations.map((entry) => [entry.reservationId, entry.status]),
      ).toEqual([
        ['RES-001', ReservationStatus.ACTIVE],
        ['RES-002', ReservationStatus.ACTIVE],
        ['RES-003', ReservationStatus.ACTIVE],
      ]);
    });

    it('returns frozen results and modifies no input', () => {
      const result = prepare();
      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(result.sale)).toBe(true);
      expect(Object.isFrozen(result.checkout.reservations[0])).toBe(true);
      expect(sale.status).toBe('OPEN');
      expect(stocks[0]).toEqual(stockOf('MILK', 100, 20));
    });
  });

  describe('checkout attempts', () => {
    it('starts a new attempt after an abandoned one', () => {
      const abandoned = checkoutOf({
        checkoutId: 'CHK-001',
        saleId: 'SAL-001',
        status: 'ABANDONED',
      });
      const result = prepare({
        request: {
          ...request,
          checkoutId: 'CHK-002',
          reservations: request.reservations.map((entry) => ({
            ...entry,
            reservationId: `${entry.reservationId}-B`,
          })),
        },
        existing: [abandoned],
      });
      expect(result.checkout.checkoutId).toBe('CHK-002');
    });

    it('rejects a second PREPARED checkout for the sale', () => {
      const active = checkoutOf({ saleId: 'SAL-001', status: 'PREPARED' });
      expect(() => prepare({ existing: [active] })).toThrow(
        errorWith(CheckoutErrorCode.ACTIVE_CHECKOUT_EXISTS),
      );
    });

    it('rejects a checkout id already used', () => {
      expect(() =>
        prepare({ existing: [checkoutOf({ checkoutId: 'CHK-001' })] }),
      ).toThrow(errorWith(CheckoutErrorCode.DUPLICATE_CHECKOUT_ID));
    });

    it('rejects a reservation id of another checkout', () => {
      const other = checkoutOf();
      expect(() =>
        prepare({
          request: {
            ...request,
            reservations: [
              { saleItemId: 'ITEM-1', reservationId: 'RES-000' },
              ...request.reservations.slice(1),
            ],
          },
          existing: [other],
        }),
      ).toThrow(errorWith(CheckoutErrorCode.RESERVATION_ID_IN_USE));
    });
  });

  describe('rejections', () => {
    it('rejects a sale that is not OPEN', () => {
      expect(() =>
        prepare({ sale: saleWith(basket, 'PENDING_PAYMENT') }),
      ).toThrow(errorWith(CheckoutErrorCode.SALE_NOT_OPEN));
    });

    it('rejects an empty sale', () => {
      expect(() =>
        prepare({
          sale: saleWith([]),
          request: { ...request, reservations: [] },
        }),
      ).toThrow(errorWith(CheckoutErrorCode.SALE_HAS_NO_ITEMS));
    });

    it('rejects a sale item without a reservation id', () => {
      expect(() =>
        prepare({
          request: { ...request, reservations: request.reservations.slice(1) },
        }),
      ).toThrow(errorWith(CheckoutErrorCode.MISSING_SALE_ITEM_RESERVATION));
    });

    it('rejects a product that can no longer be sold', () => {
      expect(() =>
        prepare({ products: [milk, bread, { ...coffee, status: 'ARCHIVED' }] }),
      ).toThrow(errorWith(CheckoutErrorCode.PRODUCT_NOT_SELLABLE));
    });

    it('rejects when stock is no longer sufficient', () => {
      expect(() =>
        prepare({ stocks: [stockOf('MILK', 21, 20), stocks[1], stocks[2]] }),
      ).toThrow(errorWith(CheckoutErrorCode.INSUFFICIENT_STOCK));
    });
  });

  describe('check order', () => {
    it('request before sale', () => {
      expect(() =>
        prepare({
          sale: saleWith(basket, 'COMPLETED'),
          request: { ...request, checkoutId: '' },
        }),
      ).toThrow(errorWith(CheckoutErrorCode.INVALID_CHECKOUT_ID));
    });

    it('assignments are checked one by one, then for repeats', () => {
      expect(() =>
        prepare({
          request: {
            ...request,
            reservations: [
              { saleItemId: 'ITEM-1', reservationId: 'R' },
              { saleItemId: 'ITEM-2', reservationId: 'R' },
              null as never,
            ],
          },
        }),
      ).toThrow(errorWith(CheckoutErrorCode.INVALID_RESERVATION_ASSIGNMENT));
    });

    it('sale before earlier checkouts', () => {
      expect(() =>
        prepare({
          sale: saleWith(basket, 'CANCELLED'),
          existing: null as never,
        }),
      ).toThrow(errorWith(CheckoutErrorCode.SALE_NOT_OPEN));
    });

    it('earlier checkouts before the catalog', () => {
      expect(() =>
        prepare({
          existing: [checkoutOf({ saleId: 'SAL-001', status: 'PREPARED' })],
          products: [],
        }),
      ).toThrow(errorWith(CheckoutErrorCode.ACTIVE_CHECKOUT_EXISTS));
    });

    it('catalog before inventory', () => {
      expect(() => prepare({ products: [milk], stocks: [] })).toThrow(
        errorWith(CheckoutErrorCode.PRODUCT_NOT_PROVIDED),
      );
    });
  });
});
