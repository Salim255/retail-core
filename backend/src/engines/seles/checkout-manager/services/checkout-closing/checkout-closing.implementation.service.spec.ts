import { CheckoutPaymentAssessment } from '../../../../payment/payment-processor/types/checkout-payment-assessment.type.js';
import { CheckoutPaymentCondition } from '../../../../payment/payment-processor/types/checkout-payment-condition.type.js';
import { StockState } from '../../../../inventory/inventory-stock-state/types/stock-state.type.js';
import { ProductState } from '../../../../product-catalog/product-state/types/product-state.type.js';
import { SaleItemState } from '../../../sale-state/types/sale-item-state.type.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleStatus } from '../../../sale-state/types/sale-status.type.js';
import { CheckoutPreparationRequest } from '../../types/checkout-preparation-request.type.js';
import { CheckoutErrorCode } from '../../types/checkout-error-code.enum.js';
import { CheckoutStateErrorCode } from '../../types/checkout-state-error-code.enum.js';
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
import { CheckoutStateTransitionServiceImpl } from '../checkout-state-transition/checkout-state-transition.implementation.service.js';
import { CheckoutInvariantsServiceImpl } from '../checkout-invariants/checkout-invariants.implementation.service.js';
import { CheckoutProductRevalidationServiceImpl } from '../checkout-product-revalidation/checkout-product-revalidation.implementation.service.js';
import { CheckoutStockAllocationServiceImpl } from '../checkout-stock-allocation/checkout-stock-allocation.implementation.service.js';
import { CheckoutPreparationServiceImpl } from '../checkout-preparation/checkout-preparation.implementation.service.js';
import { CheckoutClosingServiceImpl } from './checkout-closing.implementation.service.js';

describe('CheckoutClosingServiceImpl', () => {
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
  const checkoutClosing = new CheckoutClosingServiceImpl(
    invariants,
    new CheckoutStateTransitionServiceImpl(checkoutStateInvariants),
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
  const errorWith = (code: string) => expect.objectContaining({ code });

  /** SAL-001 prepared: sale PENDING_PAYMENT, CHK-001 PREPARED, RES-001..003 ACTIVE. */
  const prepared = preparation.prepareCheckout(
    sale,
    request,
    products,
    stocks,
    [],
  );
  const pendingSale = prepared.sale;
  const checkout = prepared.checkout;
  /** The Payment Processor's assessment of checkout in the given condition. */
  const assessmentOf = (
    condition: CheckoutPaymentCondition,
    changes: Partial<CheckoutPaymentAssessment> = {},
  ): CheckoutPaymentAssessment =>
    Object.freeze({
      checkoutId: checkout.checkoutId,
      saleId: checkout.saleId,
      currency: checkout.currency,
      requiredAmount: checkout.requiredAmount,
      condition,
      confirmedAppliedAmount:
        condition === 'SATISFIED' ? checkout.requiredAmount : 0,
      successfulPaymentId: condition === 'SATISFIED' ? 'PAY-001' : null,
      unresolvedPaymentId: condition === 'UNRESOLVED' ? 'PAY-001' : null,
      ...changes,
    });

  it('accepts a PREPARED checkout of a sale awaiting payment', () => {
    expect(() =>
      checkoutClosing.validateCheckoutCanClose(pendingSale, checkout),
    ).not.toThrow();
  });

  it.each(['COMPLETED', 'ABANDONED', 'CANCELLED'] as const)(
    'rejects a %s checkout',
    (status) => {
      expect(() =>
        checkoutClosing.validateCheckoutCanClose(pendingSale, {
          ...checkout,
          status,
        }),
      ).toThrow(errorWith(CheckoutErrorCode.CHECKOUT_NOT_PREPARED));
    },
  );

  it.each<[string, Partial<SaleState>]>([
    ['another sale', { saleId: 'SAL-002' }],
    ['another location', { locationId: 'ST-002' }],
    ['another currency', { currency: 'USD' }],
  ])('rejects a checkout of %s', (_label, changes) => {
    expect(() =>
      checkoutClosing.validateCheckoutCanClose(
        { ...pendingSale, ...changes },
        checkout,
      ),
    ).toThrow(errorWith(CheckoutErrorCode.CHECKOUT_SALE_MISMATCH));
  });

  it.each<SaleStatus>(['OPEN', 'COMPLETED', 'CANCELLED'])(
    'rejects a %s sale',
    (status) => {
      expect(() =>
        checkoutClosing.validateCheckoutCanClose(
          saleWith(basket, status),
          checkout,
        ),
      ).toThrow(errorWith(CheckoutErrorCode.SALE_NOT_PENDING_PAYMENT));
    },
  );

  it('checks the checkout, then that it belongs to the sale, then the sale', () => {
    expect(() =>
      checkoutClosing.validateCheckoutCanClose(
        { ...saleWith(basket, 'OPEN'), saleId: 'SAL-002' },
        { ...checkout, status: 'ABANDONED' },
      ),
    ).toThrow(errorWith(CheckoutErrorCode.CHECKOUT_NOT_PREPARED));
    expect(() =>
      checkoutClosing.validateCheckoutCanClose(
        { ...saleWith(basket, 'OPEN'), saleId: 'SAL-002' },
        checkout,
      ),
    ).toThrow(errorWith(CheckoutErrorCode.CHECKOUT_SALE_MISMATCH));
  });

  it('rejects an invalid checkout state', () => {
    expect(() =>
      checkoutClosing.validateCheckoutCanClose(pendingSale, {
        ...checkout,
        requiredAmount: -1,
      }),
    ).toThrow(errorWith(CheckoutStateErrorCode.INVALID_REQUIRED_AMOUNT));
  });

  it.each(['COMPLETED', 'ABANDONED', 'CANCELLED'] as const)(
    'closes the checkout as %s, changing nothing else',
    (status) => {
      const closed = checkoutClosing.closeCheckout(checkout, status);
      expect(closed).toEqual({ ...checkout, status });
      expect(Object.isFrozen(closed)).toBe(true);
      expect(checkout.status).toBe('PREPARED');
    },
  );

  it('cannot close a checkout twice', () => {
    const closed = checkoutClosing.closeCheckout(checkout, 'ABANDONED');
    expect(() => checkoutClosing.closeCheckout(closed, 'COMPLETED')).toThrow(
      errorWith(CheckoutStateErrorCode.STATUS_TRANSITION_NOT_ALLOWED),
    );
  });

  describe('validatePaymentAllowsClosing', () => {
    it.each([
      ['COMPLETED', 'SATISFIED'],
      ['ABANDONED', 'NO_PAYMENT'],
      ['CANCELLED', 'NO_PAYMENT'],
    ] as const)('accepts %s with %s', (status, condition) => {
      expect(() =>
        checkoutClosing.validatePaymentAllowsClosing(
          checkout,
          assessmentOf(condition),
          status,
        ),
      ).not.toThrow();
    });

    it.each(['COMPLETED', 'ABANDONED', 'CANCELLED'] as const)(
      'an unresolved payment blocks %s',
      (status) => {
        expect(() =>
          checkoutClosing.validatePaymentAllowsClosing(
            checkout,
            assessmentOf('UNRESOLVED'),
            status,
          ),
        ).toThrow(errorWith(CheckoutErrorCode.PAYMENT_UNRESOLVED));
      },
    );

    it('rejects a missing assessment', () => {
      expect(() =>
        checkoutClosing.validatePaymentAllowsClosing(
          checkout,
          null as never,
          'ABANDONED',
        ),
      ).toThrow(errorWith(CheckoutErrorCode.INVALID_PAYMENT_ASSESSMENT));
    });

    it('checks the assessment belongs to the checkout before its condition', () => {
      expect(() =>
        checkoutClosing.validatePaymentAllowsClosing(
          checkout,
          assessmentOf('UNRESOLVED', { checkoutId: 'CHK-002' }),
          'CANCELLED',
        ),
      ).toThrow(errorWith(CheckoutErrorCode.PAYMENT_CHECKOUT_MISMATCH));
    });
  });
});
