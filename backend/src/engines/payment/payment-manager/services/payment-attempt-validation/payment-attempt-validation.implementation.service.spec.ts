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
import { CheckoutState } from '../../../../seles/checkout-manager/types/checkout-state.type.js';
import { PaymentState } from '../../../../payment/payment-state/types/payment-state.type.js';
import { PaymentStatus } from '../../../../payment/payment-state/types/payment-status.type.js';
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
import { PaymentManagerErrorCode } from '../../types/payment-manager-error-code.enum.js';
import { PaymentManagerInvariantsServiceImpl } from '../payment-manager-invariants/payment-manager-invariants.implementation.service.js';
import { PaymentAttemptValidationServiceImpl } from '../payment-attempt-validation/payment-attempt-validation.implementation.service.js';

describe('PaymentAttemptValidationServiceImpl', () => {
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
  const attemptValidation = new PaymentAttemptValidationServiceImpl(invariants);

  const errorWith = (code: string) => expect.objectContaining({ code });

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
  /** Casts an invalid value past the type checker. */
  const bad = <T>(value: unknown): T => value as T;

  describe('assertPaymentAttemptAllowed', () => {
    it('allows the first attempt', () => {
      expect(() =>
        attemptValidation.assertPaymentAttemptAllowed('CHK-001', []),
      ).not.toThrow();
    });
    it.each(['FAILED', 'CANCELLED'] as const)(
      'allows a new attempt after a %s one',
      (status) => {
        expect(() =>
          attemptValidation.assertPaymentAttemptAllowed('CHK-001', [
            paymentOf('PAY-001', status),
          ]),
        ).not.toThrow();
      },
    );
    it('allows a new attempt after several failed ones', () => {
      expect(() =>
        attemptValidation.assertPaymentAttemptAllowed('CHK-001', [
          paymentOf('PAY-001', 'FAILED'),
          paymentOf('PAY-002', 'CANCELLED'),
          paymentOf('PAY-003', 'FAILED'),
        ]),
      ).not.toThrow();
    });
    it.each(['PENDING', 'PROCESSING', 'UNCERTAIN'] as const)(
      'blocks a new attempt while one is %s',
      (status) => {
        expect(() =>
          attemptValidation.assertPaymentAttemptAllowed('CHK-001', [
            paymentOf('PAY-001', status),
          ]),
        ).toThrow(
          errorWith(PaymentManagerErrorCode.UNRESOLVED_PAYMENT_ATTEMPT),
        );
      },
    );
    it('blocks a new attempt once the checkout is paid', () => {
      expect(() =>
        attemptValidation.assertPaymentAttemptAllowed('CHK-001', [
          paymentOf('PAY-001', 'FAILED'),
          paymentOf('PAY-002', 'SUCCEEDED'),
        ]),
      ).toThrow(errorWith(PaymentManagerErrorCode.CHECKOUT_ALREADY_PAID));
    });
    it('looks at the whole history, not only the latest attempt', () => {
      expect(() =>
        attemptValidation.assertPaymentAttemptAllowed('CHK-001', [
          paymentOf('PAY-001', 'UNCERTAIN'),
          paymentOf('PAY-002', 'FAILED'),
        ]),
      ).toThrow(errorWith(PaymentManagerErrorCode.UNRESOLVED_PAYMENT_ATTEMPT));
    });
    it('reports two successful attempts as an integrity error', () => {
      expect(() =>
        attemptValidation.assertPaymentAttemptAllowed('CHK-001', [
          paymentOf('PAY-001', 'SUCCEEDED'),
          paymentOf('PAY-002', 'SUCCEEDED'),
        ]),
      ).toThrow(
        errorWith(PaymentManagerErrorCode.MULTIPLE_SUCCESSFUL_PAYMENTS),
      );
    });
    it('ignores attempts of other checkouts', () => {
      expect(() =>
        attemptValidation.assertPaymentAttemptAllowed('CHK-001', [
          paymentOf('PAY-001', 'PROCESSING', {
            saleId: 'SAL-002',
            checkoutId: 'CHK-002',
          }),
          paymentOf('PAY-002', 'SUCCEEDED', {
            saleId: 'SAL-003',
            checkoutId: 'CHK-003',
          }),
        ]),
      ).not.toThrow();
    });
    it('rejects an invalid checkout id or collection', () => {
      expect(() =>
        attemptValidation.assertPaymentAttemptAllowed('', []),
      ).toThrow(errorWith(PaymentManagerErrorCode.INVALID_CHECKOUT_ID));
      expect(() =>
        attemptValidation.assertPaymentAttemptAllowed(
          'CHK-001',
          bad(undefined),
        ),
      ).toThrow(errorWith(PaymentManagerErrorCode.INVALID_PAYMENT_COLLECTION));
    });
  });

  describe('assertPaymentHistoryIsConsistent', () => {
    it('accepts a history that matches the checkout', () => {
      expect(() =>
        attemptValidation.assertPaymentHistoryIsConsistent(checkout, [
          paymentOf('PAY-001', 'FAILED'),
          paymentOf('PAY-002', 'PENDING', {
            saleId: 'SAL-002',
            checkoutId: 'CHK-002',
            requiredAmount: 500,
          }),
        ]),
      ).not.toThrow();
    });
    it('rejects an attempt of the checkout for another sale', () => {
      expect(() =>
        attemptValidation.assertPaymentHistoryIsConsistent(checkout, [
          paymentOf('PAY-001', 'FAILED', { saleId: 'SAL-002' }),
        ]),
      ).toThrow(errorWith(PaymentManagerErrorCode.PAYMENT_SALE_MISMATCH));
    });
    it('rejects an attempt of the checkout for another amount', () => {
      expect(() =>
        attemptValidation.assertPaymentHistoryIsConsistent(checkout, [
          paymentOf('PAY-001', 'FAILED', { requiredAmount: 1000 }),
        ]),
      ).toThrow(errorWith(PaymentManagerErrorCode.PAYMENT_AMOUNT_MISMATCH));
    });
    it('rejects an attempt of the checkout in another currency', () => {
      expect(() =>
        attemptValidation.assertPaymentHistoryIsConsistent(
          checkoutWith({ currency: 'USD' }),
          [paymentOf('PAY-001', 'FAILED')],
        ),
      ).toThrow(errorWith(PaymentManagerErrorCode.PAYMENT_CURRENCY_MISMATCH));
    });
  });
});
