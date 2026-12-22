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
import { PaymentStateErrorCode } from '../../../payment-state/types/payment-state-error-code.enum.js';
import { SaleItemState } from '../../../../seles/sale-state/types/sale-item-state.type.js';
import { SaleState } from '../../../../seles/sale-state/types/sale-state.type.js';
import { SaleStatus } from '../../../../seles/sale-state/types/sale-status.type.js';
import { CheckoutState } from '../../../../seles/checkout-manager/types/checkout-state.type.js';
import { PaymentState } from '../../../../payment/payment-state/types/payment-state.type.js';
import { PaymentStatus } from '../../../../payment/payment-state/types/payment-status.type.js';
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
import { PaymentIdValidationServiceImpl } from '../payment-id-validation/payment-id-validation.implementation.service.js';
import { PaymentCheckoutEligibilityServiceImpl } from '../payment-checkout-eligibility/payment-checkout-eligibility.implementation.service.js';
import { PaymentAttemptValidationServiceImpl } from '../payment-attempt-validation/payment-attempt-validation.implementation.service.js';
import { PaymentCreationServiceImpl } from '../payment-creation/payment-creation.implementation.service.js';

describe('PaymentCreationServiceImpl', () => {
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
  const paymentIdValidation = new PaymentIdValidationServiceImpl(invariants);
  const checkoutEligibility = new PaymentCheckoutEligibilityServiceImpl(
    invariants,
  );
  const attemptValidation = new PaymentAttemptValidationServiceImpl(invariants);
  const creation = new PaymentCreationServiceImpl(
    invariants,
    checkoutEligibility,
    paymentIdValidation,
    attemptValidation,
    paymentState,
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

  const create = (
    cmd: CreatePaymentCommand = command(),
    currentSale: SaleState = sale,
    currentCheckout: CheckoutState = checkout,
    existing: readonly PaymentState[] = [],
  ) => creation.createPayment(cmd, currentSale, currentCheckout, existing);

  describe('valid creation', () => {
    it('creates a PENDING CASH attempt with the checkout amount', () => {
      expect(create()).toEqual({
        paymentId: 'PAY-001',
        saleId: 'SAL-001',
        checkoutId: 'CHK-001',
        method: 'CASH',
        currency: 'EUR',
        requiredAmount: 1210,
        receivedAmount: 0,
        appliedAmount: 0,
        changeAmount: 0,
        status: 'PENDING',
      });
    });
    it('creates a CARD attempt', () => {
      expect(create(command({ method: 'CARD' }))).toMatchObject({
        method: 'CARD',
        status: 'PENDING',
      });
    });
    it('returns a frozen, valid Payment State', () => {
      const payment = create();
      expect(Object.isFrozen(payment)).toBe(true);
      expect(() => paymentState.validatePaymentState(payment)).not.toThrow();
    });
    it.each(['FAILED', 'CANCELLED'] as const)(
      'creates a new attempt after a %s one',
      (status) => {
        const previous = paymentOf('PAY-001', status);
        expect(
          create(command({ paymentId: 'PAY-002' }), sale, checkout, [previous]),
        ).toMatchObject({
          paymentId: 'PAY-002',
          status: 'PENDING',
        });
      },
    );
    it('is not blocked by an unresolved attempt of an unrelated checkout', () => {
      const elsewhere = paymentOf('PAY-001', 'UNCERTAIN', {
        saleId: 'SAL-002',
        checkoutId: 'CHK-002',
      });
      expect(
        create(command({ paymentId: 'PAY-002' }), sale, checkout, [elsewhere])
          .status,
      ).toBe('PENDING');
    });
    it('preserves its inputs and the payment history', () => {
      const history = Object.freeze([paymentOf('PAY-001', 'FAILED')]);
      const before = JSON.stringify([command(), sale, checkout, history]);
      create(command({ paymentId: 'PAY-002' }), sale, checkout, history);
      expect(JSON.stringify([command(), sale, checkout, history])).toBe(before);
      expect(history).toHaveLength(1);
    });
    it('is deterministic', () => {
      expect(create()).toEqual(create());
    });
  });

  describe('command', () => {
    it('rejects a missing command', () => {
      expect(() => create(bad(null))).toThrow(
        errorWith(PaymentManagerErrorCode.INVALID_PAYMENT_COMMAND),
      );
    });
    it('rejects a caller-supplied amount', () => {
      expect(() => create(bad({ ...command(), amount: 1 }))).toThrow(
        errorWith(PaymentManagerErrorCode.UNEXPECTED_COMMAND_PROPERTY),
      );
    });
    it.each([
      [
        'an empty payment id',
        { paymentId: '' },
        PaymentManagerErrorCode.INVALID_PAYMENT_ID,
      ],
      [
        'a blank payment id',
        { paymentId: '   ' },
        PaymentManagerErrorCode.INVALID_PAYMENT_ID,
      ],
      [
        'an empty sale id',
        { saleId: '' },
        PaymentManagerErrorCode.INVALID_SALE_ID,
      ],
      [
        'an empty checkout id',
        { checkoutId: '' },
        PaymentManagerErrorCode.INVALID_CHECKOUT_ID,
      ],
      [
        'an unsupported method',
        { method: bad<'CASH'>('VOUCHER') },
        PaymentManagerErrorCode.UNSUPPORTED_PAYMENT_METHOD,
      ],
    ] as const)('rejects %s', (_label, changes, code) => {
      expect(() => create(command(changes))).toThrow(errorWith(code));
    });
  });

  describe('states and associations', () => {
    it('rejects an invalid sale or checkout', () => {
      expect(() => create(command(), saleWith({ currency: '' }))).toThrow(
        errorWith(SaleStateErrorCode.INVALID_CURRENCY),
      );
      expect(() =>
        create(command(), sale, checkoutWith({ status: bad('PAID') })),
      ).toThrow(errorWith(CheckoutStateErrorCode.INVALID_CHECKOUT_STATUS));
    });
    it('rejects a command for another sale or checkout', () => {
      expect(() => create(command({ saleId: 'SAL-002' }))).toThrow(
        errorWith(PaymentManagerErrorCode.SALE_ID_MISMATCH),
      );
      expect(() => create(command({ checkoutId: 'CHK-002' }))).toThrow(
        errorWith(PaymentManagerErrorCode.CHECKOUT_ID_MISMATCH),
      );
    });
    it('rejects a checkout belonging to another sale', () => {
      expect(() =>
        create(command(), sale, checkoutWith({ saleId: 'SAL-002' })),
      ).toThrow(errorWith(PaymentManagerErrorCode.CHECKOUT_SALE_MISMATCH));
    });
  });

  describe('checkout eligibility', () => {
    it.each([
      [
        'an OPEN sale',
        saleWith({ status: 'OPEN' }),
        checkout,
        PaymentManagerErrorCode.SALE_NOT_PENDING_PAYMENT,
      ],
      [
        'a COMPLETED sale',
        saleWith({ status: 'COMPLETED' }),
        checkoutWith({ status: 'COMPLETED' }),
        PaymentManagerErrorCode.SALE_NOT_PENDING_PAYMENT,
      ],
      [
        'a CANCELLED sale',
        saleWith({ status: 'CANCELLED' }),
        checkoutWith({ status: 'CANCELLED' }),
        PaymentManagerErrorCode.SALE_NOT_PENDING_PAYMENT,
      ],
      [
        'an ABANDONED checkout',
        sale,
        checkoutWith({ status: 'ABANDONED' }),
        PaymentManagerErrorCode.CHECKOUT_NOT_PREPARED,
      ],
      [
        'a COMPLETED checkout',
        sale,
        checkoutWith({ status: 'COMPLETED' }),
        PaymentManagerErrorCode.CHECKOUT_NOT_PREPARED,
      ],
      [
        'a zero-total checkout',
        saleWith({ items: [line('ITEM-1', 'GIFT', 1, 0)] }),
        checkoutWith({ requiredAmount: 0 }),
        PaymentManagerErrorCode.PAYMENT_NOT_REQUIRED,
      ],
      [
        'a checkout amount unlike the sale total',
        sale,
        checkoutWith({ requiredAmount: 1200 }),
        PaymentManagerErrorCode.CHECKOUT_AMOUNT_MISMATCH,
      ],
      [
        'different currencies',
        sale,
        checkoutWith({ currency: 'USD' }),
        PaymentManagerErrorCode.CURRENCY_MISMATCH,
      ],
    ] as const)('rejects %s', (_label, currentSale, currentCheckout, code) => {
      expect(() => create(command(), currentSale, currentCheckout)).toThrow(
        errorWith(code),
      );
    });
  });

  describe('payment history', () => {
    it('rejects a payment id already used', () => {
      expect(() =>
        create(command(), sale, checkout, [paymentOf('PAY-001', 'FAILED')]),
      ).toThrow(errorWith(PaymentManagerErrorCode.DUPLICATE_PAYMENT_ID));
    });
    it('rejects a payment id used by another checkout', () => {
      const elsewhere = paymentOf('PAY-001', 'SUCCEEDED', {
        saleId: 'SAL-002',
        checkoutId: 'CHK-002',
      });
      expect(() => create(command(), sale, checkout, [elsewhere])).toThrow(
        errorWith(PaymentManagerErrorCode.DUPLICATE_PAYMENT_ID),
      );
    });
    it('rejects duplicated payment records', () => {
      const failed = paymentOf('PAY-001', 'FAILED');
      expect(() =>
        create(command({ paymentId: 'PAY-002' }), sale, checkout, [
          failed,
          failed,
        ]),
      ).toThrow(errorWith(PaymentManagerErrorCode.DUPLICATE_PAYMENT_RECORD));
    });
    it('rejects an invalid payment record', () => {
      const broken = paymentOf('PAY-001', 'FAILED', { receivedAmount: 5 });
      expect(() =>
        create(command({ paymentId: 'PAY-002' }), sale, checkout, [broken]),
      ).toThrow(expect.objectContaining({ name: 'InvalidPaymentStateError' }));
    });
    it.each(['PENDING', 'PROCESSING', 'UNCERTAIN'] as const)(
      'rejects a new attempt while one is %s',
      (status) => {
        expect(() =>
          create(command({ paymentId: 'PAY-002' }), sale, checkout, [
            paymentOf('PAY-001', status),
          ]),
        ).toThrow(
          errorWith(PaymentManagerErrorCode.UNRESOLVED_PAYMENT_ATTEMPT),
        );
      },
    );
    it('rejects a new attempt for a paid checkout', () => {
      expect(() =>
        create(command({ paymentId: 'PAY-002' }), sale, checkout, [
          paymentOf('PAY-001', 'SUCCEEDED'),
        ]),
      ).toThrow(errorWith(PaymentManagerErrorCode.CHECKOUT_ALREADY_PAID));
    });
    it('rejects two successful payments in the history', () => {
      expect(() =>
        create(command({ paymentId: 'PAY-003' }), sale, checkout, [
          paymentOf('PAY-001', 'SUCCEEDED'),
          paymentOf('PAY-002', 'SUCCEEDED'),
        ]),
      ).toThrow(
        errorWith(PaymentManagerErrorCode.MULTIPLE_SUCCESSFUL_PAYMENTS),
      );
    });
    it.each([
      [
        'another sale',
        { saleId: 'SAL-002' },
        PaymentManagerErrorCode.PAYMENT_SALE_MISMATCH,
      ],
      [
        'another amount',
        { requiredAmount: 1000 },
        PaymentManagerErrorCode.PAYMENT_AMOUNT_MISMATCH,
      ],
    ] as const)('rejects a history attempt for %s', (_label, changes, code) => {
      const inconsistent = Object.freeze({
        ...paymentOf('PAY-001', 'FAILED'),
        ...changes,
      });
      expect(() =>
        create(command({ paymentId: 'PAY-002' }), sale, checkout, [
          inconsistent,
        ]),
      ).toThrow(errorWith(code));
    });
    it('rejects a history attempt in another currency as an invalid record', () => {
      // Payment State accepts EUR only, so the record itself is invalid.
      const usd = Object.freeze({
        ...paymentOf('PAY-001', 'FAILED'),
        currency: 'USD',
      });
      expect(() =>
        create(command({ paymentId: 'PAY-002' }), sale, checkout, [usd]),
      ).toThrow(errorWith(PaymentStateErrorCode.UNSUPPORTED_CURRENCY));
    });
  });

  describe('check order', () => {
    it('checks the command before the states', () => {
      expect(() =>
        create(command({ paymentId: '' }), bad(null), bad(null), bad(null)),
      ).toThrow(errorWith(PaymentManagerErrorCode.INVALID_PAYMENT_ID));
    });
    it('checks eligibility before the payment history', () => {
      expect(() =>
        create(command(), saleWith({ status: 'OPEN' }), checkout, [
          paymentOf('PAY-001', 'PENDING'),
        ]),
      ).toThrow(errorWith(PaymentManagerErrorCode.SALE_NOT_PENDING_PAYMENT));
    });
  });
});
