import { PaymentStateErrorCode } from '../../../payment-state/types/payment-state-error-code.enum.js';
import { PaymentAmountInvariantsServiceImpl } from '../../../payment-amount-validator/services/payment-amount-invariants/payment-amount-invariants.implementation.service.js';
import { PaymentAmountValidationServiceImpl } from '../../../payment-amount-validator/services/payment-amount-validation/payment-amount-validation.implementation.service.js';
import { PaymentAmountSufficiencyServiceImpl } from '../../../payment-amount-validator/services/payment-amount-sufficiency/payment-amount-sufficiency.implementation.service.js';
import { PaymentAmountCashCalculationServiceImpl } from '../../../payment-amount-validator/services/payment-amount-cash-calculation/payment-amount-cash-calculation.implementation.service.js';
import { PaymentAmountCardValidationServiceImpl } from '../../../payment-amount-validator/services/payment-amount-card-validation/payment-amount-card-validation.implementation.service.js';
import { PaymentAmountConsistencyServiceImpl } from '../../../payment-amount-validator/services/payment-amount-consistency/payment-amount-consistency.implementation.service.js';
import { PaymentAmountValidatorServiceImpl } from '../../../payment-amount-validator/services/payment-amount-validator.implementation.service.js';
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
import { CheckoutState } from '../../../../seles/checkout-manager/types/checkout-state.type.js';
import { CheckoutStateErrorCode } from '../../../../seles/checkout-manager/types/checkout-state-error-code.enum.js';
import { CheckoutStateInvariantsServiceImpl } from '../../../../seles/checkout-manager/services/checkout-state-invariants/checkout-state-invariants.implementation.service.js';
import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { PaymentStatus } from '../../../payment-state/types/payment-status.type.js';
import { PaymentMethod } from '../../../payment-state/types/payment-method.type.js';
import { PaymentStateInvariantsServiceImpl } from '../../../payment-state/services/payment-state-invariants/payment-state-invariants.implementation.service.js';
import { PaymentStateCreationServiceImpl } from '../../../payment-state/services/payment-state-creation/payment-state-creation.implementation.service.js';
import { PaymentStateIdentityServiceImpl } from '../../../payment-state/services/payment-state-identity/payment-state-identity.implementation.service.js';
import { PaymentStateServiceImpl } from '../../../payment-state/services/payment-state.implementation.service.js';
import { PaymentStateTransitionServiceImpl } from '../../../payment-state/services/payment-state-transition/payment-state-transition.implementation.service.js';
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
import { PaymentManagerInvariantsServiceImpl } from '../../../payment-manager/services/payment-manager-invariants/payment-manager-invariants.implementation.service.js';
import { PaymentIdValidationServiceImpl } from '../../../payment-manager/services/payment-id-validation/payment-id-validation.implementation.service.js';
import { PaymentCheckoutEligibilityServiceImpl } from '../../../payment-manager/services/payment-checkout-eligibility/payment-checkout-eligibility.implementation.service.js';
import { PaymentAttemptValidationServiceImpl } from '../../../payment-manager/services/payment-attempt-validation/payment-attempt-validation.implementation.service.js';
import { PaymentRetrievalServiceImpl } from '../../../payment-manager/services/payment-retrieval/payment-retrieval.implementation.service.js';
import { PaymentCreationServiceImpl } from '../../../payment-manager/services/payment-creation/payment-creation.implementation.service.js';
import { PaymentManagerServiceImpl } from '../../../payment-manager/services/payment-manager.implementation.service.js';
import { PaymentManagerErrorCode } from '../../../payment-manager/types/payment-manager-error-code.enum.js';
import { PaymentProcessorInvariantsServiceImpl } from '../../services/payment-processor-invariants/payment-processor-invariants.implementation.service.js';
import { PaymentProcessorRetryProtectionServiceImpl } from '../../services/payment-processor-retry-protection/payment-processor-retry-protection.implementation.service.js';
import { PaymentProcessorCheckoutAssessmentServiceImpl } from '../../services/payment-processor-checkout-assessment/payment-processor-checkout-assessment.implementation.service.js';
import { PaymentProcessorErrorCode } from '../../types/payment-processor-error-code.enum.js';

describe('PaymentProcessorCheckoutAssessmentServiceImpl', () => {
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
  // Checkout State
  const checkoutStateInvariants = new CheckoutStateInvariantsServiceImpl();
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
  const managerInvariants = new PaymentManagerInvariantsServiceImpl(
    paymentState,
    saleState,
    checkoutStateInvariants,
    salePricing,
    paymentLifecycle,
  );
  const managerCheckoutEligibility = new PaymentCheckoutEligibilityServiceImpl(
    managerInvariants,
  );
  const managerAttemptValidation = new PaymentAttemptValidationServiceImpl(
    managerInvariants,
  );
  const paymentManager = new PaymentManagerServiceImpl(
    new PaymentCreationServiceImpl(
      managerInvariants,
      managerCheckoutEligibility,
      new PaymentIdValidationServiceImpl(managerInvariants),
      managerAttemptValidation,
      paymentState,
    ),
    new PaymentRetrievalServiceImpl(managerInvariants),
    managerCheckoutEligibility,
    managerAttemptValidation,
  );
  // Payment Method Handler
  // Payment Processor
  const invariants = new PaymentProcessorInvariantsServiceImpl(
    paymentState,
    paymentManager,
    paymentLifecycle,
    checkoutStateInvariants,
  );
  const retryProtection = new PaymentProcessorRetryProtectionServiceImpl(
    invariants,
    paymentManager,
  );
  const checkoutAssessment = new PaymentProcessorCheckoutAssessmentServiceImpl(
    invariants,
    paymentManager,
    retryProtection,
  );

  const errorWith = (code: string) => expect.objectContaining({ code });
  /** Casts an invalid value past the type checker. */
  const bad = <T>(value: unknown): T => value as T;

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
  const checkout = checkoutWith();
  /** An attempt of CHK-001 for 1210; a SUCCEEDED one has it applied. */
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
      method: 'CARD' as PaymentMethod,
      currency: 'EUR',
      requiredAmount: required,
      receivedAmount: confirmed,
      appliedAmount: confirmed,
      changeAmount: 0,
      status,
      ...changes,
    });
  };

  const assess = (
    payments: readonly PaymentState[],
    currentCheckout: CheckoutState = checkout,
  ) => checkoutAssessment.assessCheckoutPayment(currentCheckout, payments);
  const attempts = (...statuses: PaymentStatus[]) =>
    statuses.map((status, i) => paymentOf(`PAY-00${i + 1}`, status));

  describe('conditions', () => {
    it.each([
      [[], 'NO_PAYMENT'],
      [['FAILED'], 'NO_PAYMENT'],
      [['CANCELLED', 'FAILED'], 'NO_PAYMENT'],
      [['PENDING'], 'UNRESOLVED'],
      [['PROCESSING'], 'UNRESOLVED'],
      [['UNCERTAIN'], 'UNRESOLVED'],
      [['FAILED', 'SUCCEEDED'], 'SATISFIED'],
    ] as const)('EUR 12.10 with %j: %s', (statuses, condition) => {
      expect(assess(attempts(...statuses)).condition).toBe(condition);
    });
    it('NO_PAYMENT', () => {
      expect(assess(attempts('FAILED'))).toEqual({
        checkoutId: 'CHK-001',
        saleId: 'SAL-001',
        currency: 'EUR',
        requiredAmount: 1210,
        condition: 'NO_PAYMENT',
        confirmedAppliedAmount: 0,
        successfulPaymentId: null,
        unresolvedPaymentId: null,
      });
    });
    it('UNRESOLVED names the unresolved attempt', () => {
      expect(assess(attempts('FAILED', 'UNCERTAIN'))).toMatchObject({
        condition: 'UNRESOLVED',
        confirmedAppliedAmount: 0,
        successfulPaymentId: null,
        unresolvedPaymentId: 'PAY-002',
      });
    });
    it('SATISFIED names the successful attempt and its applied amount', () => {
      expect(assess(attempts('FAILED', 'SUCCEEDED'))).toMatchObject({
        condition: 'SATISFIED',
        confirmedAppliedAmount: 1210,
        successfulPaymentId: 'PAY-002',
        unresolvedPaymentId: null,
      });
    });
    it('a cash success counts what was applied, not what was received', () => {
      const cash = paymentOf('PAY-001', 'SUCCEEDED', {
        method: 'CASH',
        receivedAmount: 2000,
        changeAmount: 790,
      });
      expect(assess([cash]).confirmedAppliedAmount).toBe(1210);
    });
    it('NOT_REQUIRED: a zero-total checkout without attempts', () => {
      expect(assess([], checkoutWith({ requiredAmount: 0 }))).toEqual({
        checkoutId: 'CHK-001',
        saleId: 'SAL-001',
        currency: 'EUR',
        requiredAmount: 0,
        condition: 'NOT_REQUIRED',
        confirmedAppliedAmount: 0,
        successfulPaymentId: null,
        unresolvedPaymentId: null,
      });
    });
    it("ignores other checkouts' attempts", () => {
      expect(
        assess([
          paymentOf('PAY-009', 'SUCCEEDED', { checkoutId: 'CHK-009' }),
          paymentOf('PAY-008', 'UNCERTAIN', { checkoutId: 'CHK-008' }),
        ]).condition,
      ).toBe('NO_PAYMENT');
    });
  });

  describe('integrity errors', () => {
    it('two successful payments', () => {
      expect(() => assess(attempts('SUCCEEDED', 'SUCCEEDED'))).toThrow(
        errorWith(PaymentManagerErrorCode.MULTIPLE_SUCCESSFUL_PAYMENTS),
      );
    });
    it('two unresolved payments', () => {
      expect(() => assess(attempts('PENDING', 'UNCERTAIN'))).toThrow(
        errorWith(PaymentProcessorErrorCode.MULTIPLE_UNRESOLVED_PAYMENTS),
      );
    });
    it('a successful and an unresolved payment', () => {
      expect(() => assess(attempts('SUCCEEDED', 'UNCERTAIN'))).toThrow(
        errorWith(PaymentProcessorErrorCode.SUCCESSFUL_AND_UNRESOLVED_PAYMENTS),
      );
    });
    it('a successful payment of EUR 10.00', () => {
      expect(() =>
        assess([paymentOf('PAY-001', 'SUCCEEDED', { requiredAmount: 1000 })]),
      ).toThrow(errorWith(PaymentManagerErrorCode.PAYMENT_AMOUNT_MISMATCH));
    });
    it('an attempt of another sale', () => {
      expect(() =>
        assess([paymentOf('PAY-001', 'FAILED', { saleId: 'SAL-002' })]),
      ).toThrow(errorWith(PaymentManagerErrorCode.PAYMENT_SALE_MISMATCH));
    });
    it('duplicate payment identities', () => {
      expect(() =>
        assess([
          paymentOf('PAY-001', 'FAILED'),
          paymentOf('PAY-001', 'SUCCEEDED'),
        ]),
      ).toThrow(errorWith(PaymentManagerErrorCode.DUPLICATE_PAYMENT_RECORD));
    });
    it('a zero-total checkout with payment attempts', () => {
      expect(() =>
        assess(attempts('CANCELLED'), checkoutWith({ requiredAmount: 0 })),
      ).toThrow(
        errorWith(PaymentProcessorErrorCode.ZERO_TOTAL_CHECKOUT_HAS_PAYMENTS),
      );
    });
    it('an invalid payment record', () => {
      expect(() =>
        assess([
          paymentOf('PAY-001', 'FAILED', {
            receivedAmount: 1210,
            appliedAmount: 1210,
          }),
        ]),
      ).toThrow(
        errorWith(PaymentStateErrorCode.UNCONFIRMED_AMOUNTS_NOT_ALLOWED),
      );
    });
    it('an invalid checkout', () => {
      expect(() => assess([], checkoutWith({ checkoutId: '' }))).toThrow(
        errorWith(CheckoutStateErrorCode.INVALID_CHECKOUT_ID),
      );
    });
    it('a collection that is not a list', () => {
      expect(() => assess(bad(null))).toThrow(
        errorWith(PaymentManagerErrorCode.INVALID_PAYMENT_COLLECTION),
      );
    });
  });

  it('is read-only and returns a frozen assessment', () => {
    const payments = attempts('FAILED', 'SUCCEEDED');
    const result = assess(payments);
    expect(Object.isFrozen(result)).toBe(true);
    expect(payments).toEqual(attempts('FAILED', 'SUCCEEDED'));
  });
});
