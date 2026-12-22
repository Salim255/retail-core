import { CheckoutPaymentAssessment } from '../../../../payment/payment-processor/types/checkout-payment-assessment.type.js';
import { CheckoutPaymentCondition } from '../../../../payment/payment-processor/types/checkout-payment-condition.type.js';
import { Reservation } from '../../../../inventory/inventory-reservation/types/reservation.type.js';
import { ReservationStatus } from '../../../../inventory/inventory-reservation/types/reservation-status.enum.js';
import { StockState } from '../../../../inventory/inventory-stock-state/types/stock-state.type.js';
import { ProductState } from '../../../../product-catalog/product-state/types/product-state.type.js';
import { SaleItemState } from '../../../sale-state/types/sale-item-state.type.js';
import { SaleState } from '../../../sale-state/types/sale-state.type.js';
import { SaleStatus } from '../../../sale-state/types/sale-status.type.js';
import { CheckoutPreparationRequest } from '../../types/checkout-preparation-request.type.js';
import { CheckoutState } from '../../types/checkout-state.type.js';
import { CheckoutErrorCode } from '../../types/checkout-error-code.enum.js';
import { CheckoutStateErrorCode } from '../../types/checkout-state-error-code.enum.js';
import { SaleStateErrorCode } from '../../../sale-state/types/sale-state-error-code.enum.js';
import { ProductStateErrorCode } from '../../../../product-catalog/product-state/types/product-state-error-code.enum.js';
import { StockStateErrorCode } from '../../../../inventory/inventory-stock-state/types/stock-state-error-code.enum.js';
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
import { InventoryStockStateServiceImpl } from '../../../../inventory/inventory-stock-state/services/inventory-stock-state.implementation.service.js';
import { AvailableQuantityCalculationServiceImpl } from '../../../../inventory/inventory-availability/services/available-quantity-calculation/available-quantity-calculation.implementation.service.js';
import { RequestedQuantityValidationServiceImpl } from '../../../../inventory/inventory-availability/services/requested-quantity-validation/requested-quantity-validation.implementation.service.js';
import { StockAvailabilityCheckServiceImpl } from '../../../../inventory/inventory-availability/services/stock-availability-check/stock-availability-check.implementation.service.js';
import { InventoryAvailabilityServiceImpl } from '../../../../inventory/inventory-availability/services/inventory-availability.implementation.service.js';
import { CheckoutStateInvariantsServiceImpl } from '../checkout-state-invariants/checkout-state-invariants.implementation.service.js';
import { CheckoutInvariantsServiceImpl } from './checkout-invariants.implementation.service.js';

describe('CheckoutInvariantsServiceImpl', () => {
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

  describe('request', () => {
    it('validatePreparationRequest requires an object', () => {
      expect(() =>
        invariants.validatePreparationRequest(request),
      ).not.toThrow();
      expect(() =>
        invariants.validatePreparationRequest(null as never),
      ).toThrow(errorWith(CheckoutErrorCode.INVALID_CHECKOUT_REQUEST));
    });

    it.each(['', ' ', null, 7])(
      'validateCheckoutId rejects %p',
      (checkoutId) => {
        expect(() =>
          invariants.validateCheckoutId(checkoutId as never),
        ).toThrow(errorWith(CheckoutErrorCode.INVALID_CHECKOUT_ID));
      },
    );

    it('validateReservationAssignmentList requires a list', () => {
      expect(() =>
        invariants.validateReservationAssignmentList(request.reservations),
      ).not.toThrow();
      expect(() =>
        invariants.validateReservationAssignmentList({} as never),
      ).toThrow(errorWith(CheckoutErrorCode.INVALID_RESERVATION_ASSIGNMENTS));
    });

    it.each<[unknown, CheckoutErrorCode]>([
      [null, CheckoutErrorCode.INVALID_RESERVATION_ASSIGNMENT],
      [
        { saleItemId: ' ', reservationId: 'RES-1' },
        CheckoutErrorCode.INVALID_SALE_ITEM_ID,
      ],
      [
        { saleItemId: 'ITEM-1', reservationId: '' },
        CheckoutErrorCode.INVALID_RESERVATION_ID,
      ],
    ])('validateReservationAssignment rejects %p', (assignment, code) => {
      expect(() =>
        invariants.validateReservationAssignment(assignment as never),
      ).toThrow(errorWith(code));
    });

    it('validateReservationIdsAreUnique rejects a repeated reservation id', () => {
      expect(() =>
        invariants.validateReservationIdsAreUnique([
          { saleItemId: 'ITEM-1', reservationId: 'RES-001' },
          { saleItemId: 'ITEM-2', reservationId: 'RES-001' },
        ]),
      ).toThrow(errorWith(CheckoutErrorCode.DUPLICATE_RESERVATION_ID));
    });
  });

  describe('sale', () => {
    it('validateSaleIsOpen accepts only an OPEN sale', () => {
      expect(() => invariants.validateSaleIsOpen(sale)).not.toThrow();
      for (const status of [
        'PENDING_PAYMENT',
        'COMPLETED',
        'CANCELLED',
      ] as SaleStatus[]) {
        expect(() =>
          invariants.validateSaleIsOpen(saleWith(basket, status)),
        ).toThrow(errorWith(CheckoutErrorCode.SALE_NOT_OPEN));
      }
    });

    it('validateSaleIsOpen rejects an invalid sale', () => {
      expect(() =>
        invariants.validateSaleIsOpen({ ...sale, currency: 'euro' }),
      ).toThrow(errorWith(SaleStateErrorCode.INVALID_CURRENCY));
    });

    it('validateSaleHasItems rejects an empty sale', () => {
      expect(() => invariants.validateSaleHasItems(saleWith([]))).toThrow(
        errorWith(CheckoutErrorCode.SALE_HAS_NO_ITEMS),
      );
    });

    it('validateEverySaleItemHasOneReservation accepts one per item', () => {
      expect(() =>
        invariants.validateEverySaleItemHasOneReservation(
          sale,
          request.reservations,
        ),
      ).not.toThrow();
    });

    it.each<
      [
        string,
        { saleItemId: string; reservationId: string }[],
        CheckoutErrorCode,
      ]
    >([
      [
        'an unknown item',
        [
          ...request.reservations,
          { saleItemId: 'ITEM-9', reservationId: 'RES-009' },
        ],
        CheckoutErrorCode.UNKNOWN_SALE_ITEM,
      ],
      [
        'an item twice',
        [
          ...request.reservations,
          { saleItemId: 'ITEM-1', reservationId: 'RES-009' },
        ],
        CheckoutErrorCode.DUPLICATE_SALE_ITEM_RESERVATION,
      ],
      [
        'a missing item',
        request.reservations.slice(0, 2),
        CheckoutErrorCode.MISSING_SALE_ITEM_RESERVATION,
      ],
    ])(
      'validateEverySaleItemHasOneReservation rejects %s',
      (_label, assignments, code) => {
        expect(() =>
          invariants.validateEverySaleItemHasOneReservation(sale, assignments),
        ).toThrow(errorWith(code));
      },
    );
  });

  describe('checkout attempts', () => {
    it('validateCheckoutCollection requires a list of valid checkouts', () => {
      expect(() =>
        invariants.validateCheckoutCollection([checkoutOf()]),
      ).not.toThrow();
      expect(() =>
        invariants.validateCheckoutCollection(null as never),
      ).toThrow(errorWith(CheckoutErrorCode.INVALID_CHECKOUT_COLLECTION));
      expect(() =>
        invariants.validateCheckoutCollection([
          checkoutOf({ requiredAmount: -1 }),
        ]),
      ).toThrow(errorWith(CheckoutStateErrorCode.INVALID_REQUIRED_AMOUNT));
    });

    it('validateCheckoutIdIsUnique is case-sensitive', () => {
      expect(() =>
        invariants.validateCheckoutIdIsUnique([checkoutOf()], 'CHK-000'),
      ).toThrow(errorWith(CheckoutErrorCode.DUPLICATE_CHECKOUT_ID));
      expect(() =>
        invariants.validateCheckoutIdIsUnique([checkoutOf()], 'chk-000'),
      ).not.toThrow();
    });

    it('validateNoActiveCheckout rejects only a PREPARED checkout of the same sale', () => {
      const ofSale = (status: string) =>
        checkoutOf({ saleId: 'SAL-001', status: status as never });
      expect(() =>
        invariants.validateNoActiveCheckout([ofSale('PREPARED')], 'SAL-001'),
      ).toThrow(errorWith(CheckoutErrorCode.ACTIVE_CHECKOUT_EXISTS));
      expect(() =>
        invariants.validateNoActiveCheckout(
          [
            ofSale('ABANDONED'),
            ofSale('CANCELLED'),
            checkoutOf({ status: 'PREPARED' }),
          ],
          'SAL-001',
        ),
      ).not.toThrow();
    });

    it('validateReservationIdsAreNotInUse rejects an id of another checkout', () => {
      expect(() =>
        invariants.validateReservationIdsAreNotInUse(
          [checkoutOf()],
          [{ saleItemId: 'ITEM-1', reservationId: 'RES-000' }],
        ),
      ).toThrow(errorWith(CheckoutErrorCode.RESERVATION_ID_IN_USE));
      expect(() =>
        invariants.validateReservationIdsAreNotInUse(
          [checkoutOf()],
          request.reservations,
        ),
      ).not.toThrow();
    });
  });

  describe('product catalog', () => {
    it('validateProductCollection requires a list without repeats', () => {
      expect(() =>
        invariants.validateProductCollection(products),
      ).not.toThrow();
      expect(() => invariants.validateProductCollection({} as never)).toThrow(
        errorWith(CheckoutErrorCode.INVALID_PRODUCT_COLLECTION),
      );
      expect(() => invariants.validateProductCollection([milk, milk])).toThrow(
        errorWith(CheckoutErrorCode.DUPLICATE_PRODUCT),
      );
    });

    it('validateProductIsProvided returns the product, or rejects', () => {
      expect(invariants.validateProductIsProvided(products, 'BREAD')).toBe(
        bread,
      );
      expect(() =>
        invariants.validateProductIsProvided(products, 'TEA'),
      ).toThrow(errorWith(CheckoutErrorCode.PRODUCT_NOT_PROVIDED));
    });

    it.each(['DRAFT', 'INACTIVE', 'ARCHIVED'] as const)(
      'validateProductIsSellable rejects a %s product',
      (status) => {
        expect(() =>
          invariants.validateProductIsSellable({ ...milk, status }),
        ).toThrow(errorWith(CheckoutErrorCode.PRODUCT_NOT_SELLABLE));
      },
    );

    it('validateProductIsSellable rejects an invalid product', () => {
      expect(() =>
        invariants.validateProductIsSellable({ ...milk, sku: '' }),
      ).toThrow(errorWith(ProductStateErrorCode.INVALID_SKU));
    });

    it('validateProductCurrency rejects another currency', () => {
      expect(() =>
        invariants.validateProductCurrency(sale, { ...milk, currency: 'USD' }),
      ).toThrow(errorWith(CheckoutErrorCode.CURRENCY_MISMATCH));
    });
  });

  describe('inventory', () => {
    it('validateStockCollection requires a list without repeated positions', () => {
      expect(() => invariants.validateStockCollection(stocks)).not.toThrow();
      expect(() =>
        invariants.validateStockCollection([
          stocks[0],
          stockOf('MILK', 100, 20, 'ST-002'),
        ]),
      ).not.toThrow();
      expect(() => invariants.validateStockCollection('x' as never)).toThrow(
        errorWith(CheckoutErrorCode.INVALID_STOCK_COLLECTION),
      );
      expect(() =>
        invariants.validateStockCollection([stocks[0], stockOf('MILK', 1, 0)]),
      ).toThrow(errorWith(CheckoutErrorCode.DUPLICATE_STOCK));
    });

    it('validateStockIsProvided returns the stock at the location, or rejects', () => {
      expect(invariants.validateStockIsProvided(stocks, 'MILK', 'ST-001')).toBe(
        stocks[0],
      );
      expect(() =>
        invariants.validateStockIsProvided(stocks, 'MILK', 'ST-002'),
      ).toThrow(errorWith(CheckoutErrorCode.STOCK_NOT_PROVIDED));
    });

    it('validateStockIsProvided rejects an invalid stock state', () => {
      expect(() =>
        invariants.validateStockIsProvided(
          [stockOf('MILK', 1, 2)],
          'MILK',
          'ST-001',
        ),
      ).toThrow(errorWith(StockStateErrorCode.RESERVED_EXCEEDS_PHYSICAL));
    });

    it('validateStockIsSufficient compares with the available quantity', () => {
      expect(() =>
        invariants.validateStockIsSufficient(stocks[0], 80),
      ).not.toThrow();
      expect(() => invariants.validateStockIsSufficient(stocks[0], 81)).toThrow(
        errorWith(CheckoutErrorCode.INSUFFICIENT_STOCK),
      );
    });
  });

  describe('closing a checkout', () => {
    const preparedCheckout = checkoutOf({
      checkoutId: 'CHK-001',
      saleId: 'SAL-001',
      requiredAmount: 1210,
      status: 'PREPARED',
    });
    const reference = preparedCheckout.reservations[0];
    const active: Reservation = {
      reservationId: reference.reservationId,
      productId: reference.productId,
      locationId: reference.locationId,
      quantity: reference.quantity,
      status: ReservationStatus.ACTIVE,
    };

    it('validateCheckoutIsPrepared accepts only PREPARED', () => {
      expect(() =>
        invariants.validateCheckoutIsPrepared(preparedCheckout),
      ).not.toThrow();
      expect(() => invariants.validateCheckoutIsPrepared(checkoutOf())).toThrow(
        errorWith(CheckoutErrorCode.CHECKOUT_NOT_PREPARED),
      );
    });

    it('validateCheckoutBelongsToSale compares sale, location and currency', () => {
      const pending = saleWith(basket, 'PENDING_PAYMENT');
      expect(() =>
        invariants.validateCheckoutBelongsToSale(pending, preparedCheckout),
      ).not.toThrow();
      expect(() =>
        invariants.validateCheckoutBelongsToSale(pending, {
          ...preparedCheckout,
          saleId: 'SAL-002',
        }),
      ).toThrow(errorWith(CheckoutErrorCode.CHECKOUT_SALE_MISMATCH));
    });

    it('validateSaleIsPendingPayment accepts only PENDING_PAYMENT', () => {
      expect(() =>
        invariants.validateSaleIsPendingPayment(
          saleWith(basket, 'PENDING_PAYMENT'),
        ),
      ).not.toThrow();
      expect(() => invariants.validateSaleIsPendingPayment(sale)).toThrow(
        errorWith(CheckoutErrorCode.SALE_NOT_PENDING_PAYMENT),
      );
    });

    it('validateReservationCollection requires a list without repeats', () => {
      expect(() =>
        invariants.validateReservationCollection([active]),
      ).not.toThrow();
      expect(() =>
        invariants.validateReservationCollection({} as never),
      ).toThrow(errorWith(CheckoutErrorCode.INVALID_RESERVATION_COLLECTION));
      expect(() =>
        invariants.validateReservationCollection([active, active]),
      ).toThrow(errorWith(CheckoutErrorCode.DUPLICATE_RESERVATION));
    });

    it('validateReservationIsProvided returns the reservation, or rejects', () => {
      expect(
        invariants.validateReservationIsProvided([active], reference),
      ).toBe(active);
      expect(() =>
        invariants.validateReservationIsProvided([], reference),
      ).toThrow(errorWith(CheckoutErrorCode.RESERVATION_NOT_PROVIDED));
    });

    it('validateReservationMatchesReference compares product, location and quantity', () => {
      expect(() =>
        invariants.validateReservationMatchesReference(active, reference),
      ).not.toThrow();
      expect(() =>
        invariants.validateReservationMatchesReference(
          { ...active, quantity: 9 },
          reference,
        ),
      ).toThrow(errorWith(CheckoutErrorCode.RESERVATION_MISMATCH));
    });

    it.each([ReservationStatus.RELEASED, ReservationStatus.FULFILLED])(
      'validateReservationIsActive rejects a %s reservation',
      (status) => {
        expect(() =>
          invariants.validateReservationIsActive({ ...active, status }),
        ).toThrow(errorWith(CheckoutErrorCode.RESERVATION_NOT_ACTIVE));
      },
    );
  });

  describe('payment assessment', () => {
    const preparedCheckout = checkoutOf({
      checkoutId: 'CHK-001',
      saleId: 'SAL-001',
      requiredAmount: 1210,
      status: 'PREPARED',
    });
    /** The Payment Processor's assessment of preparedCheckout in the given condition. */
    const assessmentOf = (
      condition: CheckoutPaymentCondition,
      changes: Partial<CheckoutPaymentAssessment> = {},
    ): CheckoutPaymentAssessment =>
      Object.freeze({
        checkoutId: preparedCheckout.checkoutId,
        saleId: preparedCheckout.saleId,
        currency: preparedCheckout.currency,
        requiredAmount: preparedCheckout.requiredAmount,
        condition,
        confirmedAppliedAmount:
          condition === 'SATISFIED' ? preparedCheckout.requiredAmount : 0,
        successfulPaymentId: condition === 'SATISFIED' ? 'PAY-001' : null,
        unresolvedPaymentId: condition === 'UNRESOLVED' ? 'PAY-001' : null,
        ...changes,
      });
    const satisfied = assessmentOf('SATISFIED');

    it('accepts a satisfied assessment of this checkout', () => {
      expect(() => {
        invariants.validatePaymentAssessment(satisfied);
        invariants.validatePaymentCondition(satisfied);
        invariants.validatePaymentIsForCheckout(preparedCheckout, satisfied);
        invariants.validatePaymentIsForSale(preparedCheckout, satisfied);
        invariants.validatePaymentCurrency(preparedCheckout, satisfied);
        invariants.validatePaymentAmount(preparedCheckout, satisfied);
        invariants.validatePaymentConditionAllows(satisfied, 'COMPLETED');
        invariants.validateConfirmedPaymentAmount(preparedCheckout, satisfied);
      }).not.toThrow();
    });

    it.each([null, undefined, 'SATISFIED'])(
      'validatePaymentAssessment rejects %p',
      (value) => {
        expect(() =>
          invariants.validatePaymentAssessment(value as never),
        ).toThrow(errorWith(CheckoutErrorCode.INVALID_PAYMENT_ASSESSMENT));
      },
    );

    it.each(['PAID', 'SUCCEEDED', undefined])(
      'validatePaymentCondition rejects %p',
      (condition) => {
        expect(() =>
          invariants.validatePaymentCondition({
            ...satisfied,
            condition: condition as never,
          }),
        ).toThrow(errorWith(CheckoutErrorCode.UNKNOWN_PAYMENT_CONDITION));
      },
    );

    it('validatePaymentIsForCheckout rejects another checkout', () => {
      expect(() =>
        invariants.validatePaymentIsForCheckout(
          preparedCheckout,
          assessmentOf('SATISFIED', { checkoutId: 'CHK-002' }),
        ),
      ).toThrow(errorWith(CheckoutErrorCode.PAYMENT_CHECKOUT_MISMATCH));
    });

    it('validatePaymentIsForSale rejects another sale', () => {
      expect(() =>
        invariants.validatePaymentIsForSale(
          preparedCheckout,
          assessmentOf('SATISFIED', { saleId: 'SAL-002' }),
        ),
      ).toThrow(errorWith(CheckoutErrorCode.PAYMENT_SALE_MISMATCH));
    });

    it('validatePaymentCurrency rejects another currency', () => {
      expect(() =>
        invariants.validatePaymentCurrency(
          preparedCheckout,
          assessmentOf('SATISFIED', { currency: 'USD' }),
        ),
      ).toThrow(errorWith(CheckoutErrorCode.PAYMENT_CURRENCY_MISMATCH));
    });

    it.each([1209, 1211, 0])(
      'validatePaymentAmount rejects an obligation of %p cents',
      (requiredAmount) => {
        expect(() =>
          invariants.validatePaymentAmount(
            preparedCheckout,
            assessmentOf('SATISFIED', { requiredAmount }),
          ),
        ).toThrow(errorWith(CheckoutErrorCode.PAYMENT_AMOUNT_MISMATCH));
      },
    );

    it.each([
      ['COMPLETED', 'NO_PAYMENT', CheckoutErrorCode.PAYMENT_NOT_SATISFIED],
      ['COMPLETED', 'UNRESOLVED', CheckoutErrorCode.PAYMENT_UNRESOLVED],
      ['COMPLETED', 'SATISFIED', null],
      ['COMPLETED', 'NOT_REQUIRED', null],
      ['ABANDONED', 'NO_PAYMENT', null],
      ['ABANDONED', 'UNRESOLVED', CheckoutErrorCode.PAYMENT_UNRESOLVED],
      ['ABANDONED', 'SATISFIED', CheckoutErrorCode.PAYMENT_ALREADY_COLLECTED],
      ['ABANDONED', 'NOT_REQUIRED', null],
      ['CANCELLED', 'NO_PAYMENT', null],
      ['CANCELLED', 'UNRESOLVED', CheckoutErrorCode.PAYMENT_UNRESOLVED],
      ['CANCELLED', 'SATISFIED', CheckoutErrorCode.PAYMENT_ALREADY_COLLECTED],
      ['CANCELLED', 'NOT_REQUIRED', null],
    ] as const)(
      'validatePaymentConditionAllows: %s with %s -> %s',
      (status, condition, rejection) => {
        const check = () =>
          invariants.validatePaymentConditionAllows(
            assessmentOf(condition),
            status,
          );
        if (rejection === null) {
          expect(check).not.toThrow();
        } else {
          expect(check).toThrow(errorWith(rejection));
        }
      },
    );

    it.each([1209, 1211, 0, 12.1])(
      'validateConfirmedPaymentAmount rejects %p cents applied',
      (confirmedAppliedAmount) => {
        expect(() =>
          invariants.validateConfirmedPaymentAmount(
            preparedCheckout,
            assessmentOf('SATISFIED', { confirmedAppliedAmount }),
          ),
        ).toThrow(errorWith(CheckoutErrorCode.CONFIRMED_AMOUNT_MISMATCH));
      },
    );

    it('validateConfirmedPaymentAmount: nothing confirmed for a zero total', () => {
      const free = checkoutOf({
        checkoutId: 'CHK-001',
        saleId: 'SAL-001',
        requiredAmount: 0,
        status: 'PREPARED',
      });
      expect(() =>
        invariants.validateConfirmedPaymentAmount(free, {
          ...assessmentOf('NOT_REQUIRED'),
          requiredAmount: 0,
        }),
      ).not.toThrow();
    });
  });
});
