import { PaymentLifecycleInvariantsServiceImpl } from '../../../payment-lifecycle-manager/services/payment-lifecycle-invariants/payment-lifecycle-invariants.implementation.service.js';
import { PaymentLifecycleTransitionServiceImpl } from '../../../payment-lifecycle-manager/services/payment-lifecycle-transition/payment-lifecycle-transition.implementation.service.js';
import { PaymentLifecycleResultValidationServiceImpl } from '../../../payment-lifecycle-manager/services/payment-lifecycle-result-validation/payment-lifecycle-result-validation.implementation.service.js';
import { PaymentLifecycleProcessingStartServiceImpl } from '../../../payment-lifecycle-manager/services/payment-lifecycle-processing-start/payment-lifecycle-processing-start.implementation.service.js';
import { PaymentLifecycleSuccessServiceImpl } from '../../../payment-lifecycle-manager/services/payment-lifecycle-success/payment-lifecycle-success.implementation.service.js';
import { PaymentLifecycleFailureServiceImpl } from '../../../payment-lifecycle-manager/services/payment-lifecycle-failure/payment-lifecycle-failure.implementation.service.js';
import { PaymentLifecycleUncertaintyServiceImpl } from '../../../payment-lifecycle-manager/services/payment-lifecycle-uncertainty/payment-lifecycle-uncertainty.implementation.service.js';
import { PaymentLifecycleCancellationServiceImpl } from '../../../payment-lifecycle-manager/services/payment-lifecycle-cancellation/payment-lifecycle-cancellation.implementation.service.js';
import { PaymentLifecycleEligibilityServiceImpl } from '../../../payment-lifecycle-manager/services/payment-lifecycle-eligibility/payment-lifecycle-eligibility.implementation.service.js';
import { PaymentLifecycleManagerServiceImpl } from '../../../payment-lifecycle-manager/services/payment-lifecycle-manager.implementation.service.js';
import { PaymentStateTransitionServiceImpl } from '../../../payment-state/services/payment-state-transition/payment-state-transition.implementation.service.js';
import { PaymentAmountInvariantsServiceImpl } from '../../../payment-amount-validator/services/payment-amount-invariants/payment-amount-invariants.implementation.service.js';
import { PaymentAmountValidationServiceImpl } from '../../../payment-amount-validator/services/payment-amount-validation/payment-amount-validation.implementation.service.js';
import { PaymentAmountSufficiencyServiceImpl } from '../../../payment-amount-validator/services/payment-amount-sufficiency/payment-amount-sufficiency.implementation.service.js';
import { PaymentAmountCashCalculationServiceImpl } from '../../../payment-amount-validator/services/payment-amount-cash-calculation/payment-amount-cash-calculation.implementation.service.js';
import { PaymentAmountCardValidationServiceImpl } from '../../../payment-amount-validator/services/payment-amount-card-validation/payment-amount-card-validation.implementation.service.js';
import { PaymentAmountConsistencyServiceImpl } from '../../../payment-amount-validator/services/payment-amount-consistency/payment-amount-consistency.implementation.service.js';
import { PaymentAmountValidatorServiceImpl } from '../../../payment-amount-validator/services/payment-amount-validator.implementation.service.js';
import { SaleItemState } from '../../../../seles/sale-state/types/sale-item-state.type.js';
import { SaleState } from '../../../../seles/sale-state/types/sale-state.type.js';
import { SaleStatus } from '../../../../seles/sale-state/types/sale-status.type.js';
import { CheckoutState } from '../../../../seles/checkout-manager/types/checkout-state.type.js';
import { PaymentState } from '../../../../payment/payment-state/types/payment-state.type.js';
import { PaymentStatus } from '../../../../payment/payment-state/types/payment-status.type.js';
import { PaymentStateErrorCode } from '../../../../payment/payment-state/types/payment-state-error-code.enum.js';
import { SaleStateErrorCode } from '../../../../seles/sale-state/types/sale-state-error-code.enum.js';
import { CheckoutStateErrorCode } from '../../../../seles/checkout-manager/types/checkout-state-error-code.enum.js';
import { SaleStateInvariantsServiceImpl } from '../../../../seles/sale-state/services/sale-state-invariants/sale-state-invariants.implementation.service.js';
import { SaleStateCreationServiceImpl } from '../../../../seles/sale-state/services/sale-state-creation/sale-state-creation.implementation.service.js';
import { SaleStateIdentityServiceImpl } from '../../../../seles/sale-state/services/sale-state-identity/sale-state-identity.implementation.service.js';
import { SaleStateTotalsServiceImpl } from '../../../../seles/sale-state/services/sale-state-totals/sale-state-totals.implementation.service.js';
import { SaleStateServiceImpl } from '../../../../seles/sale-state/services/sale-state.implementation.service.js';
import { SalePricingInvariantsServiceImpl } from '../../../../seles/sale-pricing-calculator/services/sale-pricing-invariants/sale-pricing-invariants.implementation.service.js';
import { SalePricingLineTotalServiceImpl } from '../../../../seles/sale-pricing-calculator/services/sale-pricing-line-total/sale-pricing-line-total.implementation.service.js';
import { SalePricingSaleTotalServiceImpl } from '../../../../seles/sale-pricing-calculator/services/sale-pricing-sale-total/sale-pricing-sale-total.implementation.service.js';
import { SalePricingTotalQuantityServiceImpl } from '../../../../seles/sale-pricing-calculator/services/sale-pricing-total-quantity/sale-pricing-total-quantity.implementation.service.js';
import { SalePricingDistinctProductsServiceImpl } from '../../../../seles/sale-pricing-calculator/services/sale-pricing-distinct-products/sale-pricing-distinct-products.implementation.service.js';
import { SalePricingSummaryServiceImpl } from '../../../../seles/sale-pricing-calculator/services/sale-pricing-summary/sale-pricing-summary.implementation.service.js';
import { SalePricingCalculatorServiceImpl } from '../../../../seles/sale-pricing-calculator/services/sale-pricing-calculator.implementation.service.js';
import { CheckoutStateInvariantsServiceImpl } from '../../../../seles/checkout-manager/services/checkout-state-invariants/checkout-state-invariants.implementation.service.js';
import { PaymentStateInvariantsServiceImpl } from '../../../../payment/payment-state/services/payment-state-invariants/payment-state-invariants.implementation.service.js';
import { PaymentStateCreationServiceImpl } from '../../../../payment/payment-state/services/payment-state-creation/payment-state-creation.implementation.service.js';
import { PaymentStateIdentityServiceImpl } from '../../../../payment/payment-state/services/payment-state-identity/payment-state-identity.implementation.service.js';
import { PaymentStateServiceImpl } from '../../../../payment/payment-state/services/payment-state.implementation.service.js';
import { CreatePaymentCommand } from '../../types/create-payment-command.type.js';
import { PaymentManagerErrorCode } from '../../types/payment-manager-error-code.enum.js';
import { PaymentManagerInvariantsServiceImpl } from '../payment-manager-invariants/payment-manager-invariants.implementation.service.js';

describe('PaymentManagerInvariantsServiceImpl', () => {
  // Payment Amount Validator
  const paymentAmountInvariants = new PaymentAmountInvariantsServiceImpl();
  const paymentAmountValidation = new PaymentAmountValidationServiceImpl(
    paymentAmountInvariants,
  );
  const paymentAmountValidator = new PaymentAmountValidatorServiceImpl(
    paymentAmountValidation,
    new PaymentAmountSufficiencyServiceImpl(
      paymentAmountInvariants,
      paymentAmountValidation,
    ),
    new PaymentAmountCashCalculationServiceImpl(
      paymentAmountInvariants,
      paymentAmountValidation,
    ),
    new PaymentAmountCardValidationServiceImpl(
      paymentAmountInvariants,
      paymentAmountValidation,
    ),
    new PaymentAmountConsistencyServiceImpl(
      paymentAmountInvariants,
      paymentAmountValidation,
    ),
  );
  // Sale State
  const saleInvariants = new SaleStateInvariantsServiceImpl();
  const saleState = new SaleStateServiceImpl(
    saleInvariants,
    new SaleStateCreationServiceImpl(saleInvariants),
    new SaleStateIdentityServiceImpl(saleInvariants),
    new SaleStateTotalsServiceImpl(saleInvariants),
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
  // Payment State
  const paymentStateInvariants = new PaymentStateInvariantsServiceImpl(
    paymentAmountValidator,
  );
  const paymentState = new PaymentStateServiceImpl(
    paymentStateInvariants,
    new PaymentStateCreationServiceImpl(paymentStateInvariants),
    new PaymentStateIdentityServiceImpl(paymentStateInvariants),
  );
  // Payment Lifecycle Manager
  const lifecycleInvariants = new PaymentLifecycleInvariantsServiceImpl(
    paymentState,
    paymentAmountValidator,
  );
  const lifecycleTransition = new PaymentLifecycleTransitionServiceImpl(
    lifecycleInvariants,
    new PaymentStateTransitionServiceImpl(paymentStateInvariants),
  );
  const lifecycleResultValidation =
    new PaymentLifecycleResultValidationServiceImpl(lifecycleInvariants);
  const paymentLifecycle = new PaymentLifecycleManagerServiceImpl(
    new PaymentLifecycleProcessingStartServiceImpl(lifecycleTransition),
    new PaymentLifecycleSuccessServiceImpl(
      lifecycleTransition,
      lifecycleResultValidation,
    ),
    new PaymentLifecycleFailureServiceImpl(
      lifecycleTransition,
      lifecycleResultValidation,
    ),
    new PaymentLifecycleUncertaintyServiceImpl(
      lifecycleTransition,
      lifecycleResultValidation,
    ),
    new PaymentLifecycleCancellationServiceImpl(lifecycleTransition),
    new PaymentLifecycleEligibilityServiceImpl(lifecycleInvariants),
  );
  // Payment Manager
  const invariants = new PaymentManagerInvariantsServiceImpl(
    paymentState,
    saleState,
    new CheckoutStateInvariantsServiceImpl(),
    salePricing,
    paymentLifecycle,
  );

  const errorWith = (code: string) => expect.objectContaining({ code });

  const line = (
    saleItemId: string,
    productId: string,
    quantity: number,
    unitPrice: number,
  ): SaleItemState =>
    Object.freeze({
      saleItemId,
      productId,
      productName: productId,
      sku: `${productId}-SKU`,
      quantity,
      unitPrice,
    });
  /** Milk 2 x 1.50, bread 3 x 1.20, coffee 1 x 5.50 = EUR 12.10. */
  const basket = Object.freeze([
    line('ITEM-1', 'MILK', 2, 1.5),
    line('ITEM-2', 'BREAD', 3, 1.2),
    line('ITEM-3', 'COFFEE', 1, 5.5),
  ]);
  /** SAL-001 at ST-001, PENDING_PAYMENT unless changed. */
  const saleWith = (changes: Partial<SaleState> = {}): SaleState =>
    Object.freeze({
      saleId: 'SAL-001',
      locationId: 'ST-001',
      cashierId: 'CSH-001',
      currency: 'EUR',
      customerId: null,
      status: 'PENDING_PAYMENT' as SaleStatus,
      items: basket,
      ...changes,
    });
  /** CHK-001 for SAL-001, PREPARED, EUR 12.10 (1210), unless changed. */
  const checkoutWith = (changes: Partial<CheckoutState> = {}): CheckoutState =>
    Object.freeze({
      checkoutId: 'CHK-001',
      saleId: 'SAL-001',
      locationId: 'ST-001',
      currency: 'EUR',
      requiredAmount: 1210,
      status: 'PREPARED' as const,
      reservations: Object.freeze([
        Object.freeze({
          reservationId: 'RES-001',
          saleItemId: 'ITEM-1',
          productId: 'MILK',
          locationId: 'ST-001',
          quantity: 2,
        }),
        Object.freeze({
          reservationId: 'RES-002',
          saleItemId: 'ITEM-2',
          productId: 'BREAD',
          locationId: 'ST-001',
          quantity: 3,
        }),
        Object.freeze({
          reservationId: 'RES-003',
          saleItemId: 'ITEM-3',
          productId: 'COFFEE',
          locationId: 'ST-001',
          quantity: 1,
        }),
      ]),
      ...changes,
    });
  const sale = saleWith();
  const checkout = checkoutWith();
  /** A CARD attempt of CHK-001 for 1210; SUCCEEDED ones have it applied. */
  const paymentOf = (
    paymentId: string,
    status: PaymentStatus,
    changes: Partial<PaymentState> = {},
  ): PaymentState => {
    const required = changes.requiredAmount ?? 1210;
    const confirmed = status === 'SUCCEEDED' ? required : 0;
    return Object.freeze({
      paymentId,
      saleId: 'SAL-001',
      checkoutId: 'CHK-001',
      method: 'CARD' as const,
      currency: 'EUR',
      requiredAmount: required,
      receivedAmount: confirmed,
      appliedAmount: confirmed,
      changeAmount: 0,
      status,
      ...changes,
    });
  };
  const command = (
    changes: Partial<CreatePaymentCommand> = {},
  ): CreatePaymentCommand =>
    Object.freeze({
      paymentId: 'PAY-001',
      saleId: 'SAL-001',
      checkoutId: 'CHK-001',
      method: 'CASH' as const,
      ...changes,
    });
  /** Casts an invalid value past the type checker. */
  const bad = <T>(value: unknown): T => value as T;

  describe('command', () => {
    it('accepts an object command', () => {
      expect(() =>
        invariants.validateCreatePaymentCommand(command()),
      ).not.toThrow();
    });
    it.each([null, undefined, 'PAY-001', 42])(
      'rejects %s as a command',
      (value) => {
        expect(() =>
          invariants.validateCreatePaymentCommand(bad(value)),
        ).toThrow(errorWith(PaymentManagerErrorCode.INVALID_PAYMENT_COMMAND));
      },
    );
    it('accepts a command with only its four fields', () => {
      expect(() =>
        invariants.validateCommandHasOnlyKnownProperties(command()),
      ).not.toThrow();
    });
    it.each(['amount', 'requiredAmount', 'status', 'currency'])(
      'rejects the unexpected property %s',
      (field) => {
        expect(() =>
          invariants.validateCommandHasOnlyKnownProperties(
            bad({ ...command(), [field]: 1 }),
          ),
        ).toThrow(
          errorWith(PaymentManagerErrorCode.UNEXPECTED_COMMAND_PROPERTY),
        );
      },
    );
  });

  describe('ids and method', () => {
    it.each(['', '   ', null, undefined, 7])(
      'PM-01 rejects payment id %s',
      (id) => {
        expect(() => invariants.validatePaymentId(bad(id))).toThrow(
          errorWith(PaymentManagerErrorCode.INVALID_PAYMENT_ID),
        );
      },
    );
    it.each(['', ' ', null])('rejects sale id %s', (id) => {
      expect(() => invariants.validateSaleId(bad(id))).toThrow(
        errorWith(PaymentManagerErrorCode.INVALID_SALE_ID),
      );
    });
    it.each(['', ' ', null])('rejects checkout id %s', (id) => {
      expect(() => invariants.validateCheckoutId(bad(id))).toThrow(
        errorWith(PaymentManagerErrorCode.INVALID_CHECKOUT_ID),
      );
    });
    it('accepts valid ids', () => {
      expect(() => invariants.validatePaymentId('PAY-001')).not.toThrow();
      expect(() => invariants.validateSaleId('SAL-001')).not.toThrow();
      expect(() => invariants.validateCheckoutId('CHK-001')).not.toThrow();
    });
    it.each(['CASH', 'CARD'])('PM-03 accepts %s', (method) => {
      expect(() => invariants.validatePaymentMethod(bad(method))).not.toThrow();
    });
    it.each(['VOUCHER', 'cash', '', null])(
      'PM-03 rejects method %s',
      (method) => {
        expect(() => invariants.validatePaymentMethod(bad(method))).toThrow(
          errorWith(PaymentManagerErrorCode.UNSUPPORTED_PAYMENT_METHOD),
        );
      },
    );
  });

  describe('current states', () => {
    it('PM-04 delegates sale validation to Sale State', () => {
      expect(() => invariants.validateSaleState(sale)).not.toThrow();
      expect(() =>
        invariants.validateSaleState(saleWith({ saleId: '' })),
      ).toThrow(errorWith(SaleStateErrorCode.INVALID_SALE_ID));
    });
    it('PM-05 delegates checkout validation to Checkout State', () => {
      expect(() => invariants.validateCheckoutState(checkout)).not.toThrow();
      expect(() =>
        invariants.validateCheckoutState(checkoutWith({ checkoutId: '' })),
      ).toThrow(errorWith(CheckoutStateErrorCode.INVALID_CHECKOUT_ID));
    });
  });

  describe('associations', () => {
    it('PM-06 rejects a command for another sale, case-sensitively', () => {
      expect(() =>
        invariants.validateCommandMatchesSale(command(), sale),
      ).not.toThrow();
      expect(() =>
        invariants.validateCommandMatchesSale(
          command({ saleId: 'sal-001' }),
          sale,
        ),
      ).toThrow(errorWith(PaymentManagerErrorCode.SALE_ID_MISMATCH));
    });
    it('PM-06 rejects a command for another checkout', () => {
      expect(() =>
        invariants.validateCommandMatchesCheckout(command(), checkout),
      ).not.toThrow();
      expect(() =>
        invariants.validateCommandMatchesCheckout(
          command({ checkoutId: 'CHK-002' }),
          checkout,
        ),
      ).toThrow(errorWith(PaymentManagerErrorCode.CHECKOUT_ID_MISMATCH));
    });
    it('PM-07 rejects a checkout of another sale or location', () => {
      expect(() =>
        invariants.validateCheckoutBelongsToSale(sale, checkout),
      ).not.toThrow();
      expect(() =>
        invariants.validateCheckoutBelongsToSale(
          sale,
          checkoutWith({ saleId: 'SAL-002' }),
        ),
      ).toThrow(errorWith(PaymentManagerErrorCode.CHECKOUT_SALE_MISMATCH));
      expect(() =>
        invariants.validateCheckoutBelongsToSale(
          sale,
          checkoutWith({ locationId: 'ST-002' }),
        ),
      ).toThrow(errorWith(PaymentManagerErrorCode.CHECKOUT_SALE_MISMATCH));
    });
  });

  describe('checkout eligibility', () => {
    it.each(['OPEN', 'COMPLETED', 'CANCELLED'] as const)(
      'PM-08 rejects a %s sale',
      (status) => {
        expect(() =>
          invariants.validateSaleIsPendingPayment(saleWith({ status })),
        ).toThrow(errorWith(PaymentManagerErrorCode.SALE_NOT_PENDING_PAYMENT));
      },
    );
    it('PM-08 accepts a PENDING_PAYMENT sale', () => {
      expect(() => invariants.validateSaleIsPendingPayment(sale)).not.toThrow();
    });
    it.each(['COMPLETED', 'ABANDONED', 'CANCELLED'] as const)(
      'PM-09 rejects a %s checkout',
      (status) => {
        expect(() =>
          invariants.validateCheckoutIsPrepared(checkoutWith({ status })),
        ).toThrow(errorWith(PaymentManagerErrorCode.CHECKOUT_NOT_PREPARED));
      },
    );
    it('PM-09 accepts a PREPARED checkout', () => {
      expect(() =>
        invariants.validateCheckoutIsPrepared(checkout),
      ).not.toThrow();
    });
    it('PM-10 rejects a zero-total checkout', () => {
      expect(() =>
        invariants.validatePaymentIsRequired(
          checkoutWith({ requiredAmount: 0 }),
        ),
      ).toThrow(errorWith(PaymentManagerErrorCode.PAYMENT_NOT_REQUIRED));
      expect(() =>
        invariants.validatePaymentIsRequired(checkout),
      ).not.toThrow();
    });
    it('PM-11 compares the checkout amount with the locked sale total in cents', () => {
      expect(() =>
        invariants.validateCheckoutAmountMatchesSale(sale, checkout),
      ).not.toThrow();
      expect(() =>
        invariants.validateCheckoutAmountMatchesSale(
          sale,
          checkoutWith({ requiredAmount: 1000 }),
        ),
      ).toThrow(errorWith(PaymentManagerErrorCode.CHECKOUT_AMOUNT_MISMATCH));
      expect(() =>
        invariants.validateCheckoutAmountMatchesSale(
          saleWith({ items: [line('ITEM-1', 'MILK', 1, 1.5)] }),
          checkout,
        ),
      ).toThrow(errorWith(PaymentManagerErrorCode.CHECKOUT_AMOUNT_MISMATCH));
    });
    it('PM-12 rejects different sale and checkout currencies', () => {
      expect(() =>
        invariants.validateCurrenciesMatch(sale, checkout),
      ).not.toThrow();
      expect(() =>
        invariants.validateCurrenciesMatch(
          sale,
          checkoutWith({ currency: 'USD' }),
        ),
      ).toThrow(errorWith(PaymentManagerErrorCode.CURRENCY_MISMATCH));
    });
    it('rejects a currency payments cannot be taken in', () => {
      expect(() =>
        invariants.validateCheckoutCurrencyIsPayable(checkout),
      ).not.toThrow();
      expect(() =>
        invariants.validateCheckoutCurrencyIsPayable(
          checkoutWith({ currency: 'USD' }),
        ),
      ).toThrow(
        errorWith(PaymentManagerErrorCode.UNSUPPORTED_PAYMENT_CURRENCY),
      );
    });
  });

  describe('payment collection', () => {
    it('accepts an empty or valid collection', () => {
      expect(() => invariants.validatePaymentCollection([])).not.toThrow();
      expect(() =>
        invariants.validatePaymentCollection([
          paymentOf('PAY-001', 'FAILED'),
          paymentOf('PAY-002', 'PENDING'),
        ]),
      ).not.toThrow();
    });
    it.each([null, undefined, {}, 'PAY-001'])(
      'rejects %s as a collection',
      (value) => {
        expect(() => invariants.validatePaymentCollection(bad(value))).toThrow(
          errorWith(PaymentManagerErrorCode.INVALID_PAYMENT_COLLECTION),
        );
      },
    );
    it('rejects an invalid payment record through Payment State', () => {
      expect(() =>
        invariants.validatePaymentCollection([
          paymentOf('PAY-001', 'PENDING', { requiredAmount: 0 }),
        ]),
      ).toThrow(errorWith(PaymentStateErrorCode.INVALID_REQUIRED_AMOUNT));
    });
    it('PMI-01 rejects two records sharing a payment id', () => {
      expect(() =>
        invariants.validatePaymentCollection([
          paymentOf('PAY-001', 'FAILED'),
          paymentOf('PAY-001', 'PENDING'),
        ]),
      ).toThrow(errorWith(PaymentManagerErrorCode.DUPLICATE_PAYMENT_RECORD));
    });
    it('PM-02 rejects a used id whatever its status or checkout', () => {
      for (const existing of [
        paymentOf('PAY-001', 'FAILED'),
        paymentOf('PAY-001', 'CANCELLED'),
        paymentOf('PAY-001', 'PENDING', {
          checkoutId: 'CHK-999',
          saleId: 'SAL-999',
        }),
      ]) {
        expect(() =>
          invariants.validatePaymentIdIsUnique('PAY-001', [existing]),
        ).toThrow(errorWith(PaymentManagerErrorCode.DUPLICATE_PAYMENT_ID));
      }
    });
    it('PM-02 compares ids case-sensitively', () => {
      expect(() =>
        invariants.validatePaymentIdIsUnique('pay-001', [
          paymentOf('PAY-001', 'FAILED'),
        ]),
      ).not.toThrow();
    });
    it('PMI-02..04 reject an attempt that does not match its checkout', () => {
      const payment = paymentOf('PAY-001', 'FAILED');
      expect(() =>
        invariants.validatePaymentSaleMatchesCheckout(checkout, payment),
      ).not.toThrow();
      expect(() =>
        invariants.validatePaymentAmountMatchesCheckout(checkout, payment),
      ).not.toThrow();
      expect(() =>
        invariants.validatePaymentCurrencyMatchesCheckout(checkout, payment),
      ).not.toThrow();
      expect(() =>
        invariants.validatePaymentSaleMatchesCheckout(
          checkout,
          paymentOf('PAY-001', 'FAILED', { saleId: 'SAL-002' }),
        ),
      ).toThrow(errorWith(PaymentManagerErrorCode.PAYMENT_SALE_MISMATCH));
      expect(() =>
        invariants.validatePaymentAmountMatchesCheckout(
          checkout,
          paymentOf('PAY-001', 'FAILED', { requiredAmount: 1000 }),
        ),
      ).toThrow(errorWith(PaymentManagerErrorCode.PAYMENT_AMOUNT_MISMATCH));
      expect(() =>
        invariants.validatePaymentCurrencyMatchesCheckout(
          checkoutWith({ currency: 'USD' }),
          payment,
        ),
      ).toThrow(errorWith(PaymentManagerErrorCode.PAYMENT_CURRENCY_MISMATCH));
    });
    it('PMI-06 rejects two successful attempts', () => {
      expect(() =>
        invariants.validateAtMostOneSuccessfulPayment([
          paymentOf('PAY-001', 'SUCCEEDED'),
        ]),
      ).not.toThrow();
      expect(() =>
        invariants.validateAtMostOneSuccessfulPayment([
          paymentOf('PAY-001', 'SUCCEEDED'),
          paymentOf('PAY-002', 'SUCCEEDED'),
        ]),
      ).toThrow(
        errorWith(PaymentManagerErrorCode.MULTIPLE_SUCCESSFUL_PAYMENTS),
      );
    });
    it('PM-14 rejects a paid checkout', () => {
      expect(() =>
        invariants.validateCheckoutIsNotPaid([paymentOf('PAY-001', 'FAILED')]),
      ).not.toThrow();
      expect(() =>
        invariants.validateCheckoutIsNotPaid([
          paymentOf('PAY-001', 'SUCCEEDED'),
        ]),
      ).toThrow(errorWith(PaymentManagerErrorCode.CHECKOUT_ALREADY_PAID));
    });
    it.each(['PENDING', 'PROCESSING', 'UNCERTAIN'] as const)(
      'PM-13 rejects a %s attempt',
      (status) => {
        expect(() =>
          invariants.validateNoUnresolvedPayment([
            paymentOf('PAY-001', status),
          ]),
        ).toThrow(
          errorWith(PaymentManagerErrorCode.UNRESOLVED_PAYMENT_ATTEMPT),
        );
      },
    );
    it.each(['SUCCEEDED', 'FAILED', 'CANCELLED'] as const)(
      'PM-13 does not treat a %s attempt as unresolved',
      (status) => {
        expect(() =>
          invariants.validateNoUnresolvedPayment([
            paymentOf('PAY-001', status),
          ]),
        ).not.toThrow();
      },
    );
  });
});
