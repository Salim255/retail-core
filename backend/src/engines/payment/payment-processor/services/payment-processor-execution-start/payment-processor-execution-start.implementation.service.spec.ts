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
import { CheckoutStateInvariantsServiceImpl } from '../../../../seles/checkout-manager/services/checkout-state-invariants/checkout-state-invariants.implementation.service.js';
import { PaymentState } from '../../../payment-state/types/payment-state.type.js';
import { PaymentStatus } from '../../../payment-state/types/payment-status.type.js';
import { PaymentMethod } from '../../../payment-state/types/payment-method.type.js';
import { PaymentStateErrorCode } from '../../../payment-state/types/payment-state-error-code.enum.js';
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
import { PaymentProcessorExecutionEligibilityServiceImpl } from '../../services/payment-processor-execution-eligibility/payment-processor-execution-eligibility.implementation.service.js';
import { PaymentProcessorExecutionStartServiceImpl } from '../../services/payment-processor-execution-start/payment-processor-execution-start.implementation.service.js';
import { PaymentProcessorErrorCode } from '../../types/payment-processor-error-code.enum.js';

describe('PaymentProcessorExecutionStartServiceImpl', () => {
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
  const executionEligibility =
    new PaymentProcessorExecutionEligibilityServiceImpl(
      invariants,
      paymentManager,
    );
  const executionStart = new PaymentProcessorExecutionStartServiceImpl(
    invariants,
    executionEligibility,
    retryProtection,
    paymentLifecycle,
  );

  const errorWith = (code: string) => expect.objectContaining({ code });
  /** Casts an invalid value past the type checker. */
  const bad = <T>(value: unknown): T => value as T;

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

  const pending = paymentOf('PAY-001', 'PENDING');
  const start = (
    payment: PaymentState = pending,
    payments: readonly PaymentState[] = [payment],
    command: { paymentId: string } = { paymentId: payment.paymentId },
    currentSale: SaleState = sale,
    currentCheckout: CheckoutState = checkout,
  ) =>
    executionStart.startPayment(
      payment,
      command,
      currentSale,
      currentCheckout,
      payments,
    );

  it('moves an eligible PENDING payment into PROCESSING', () => {
    expect(start()).toEqual({
      paymentId: 'PAY-001',
      saleId: 'SAL-001',
      checkoutId: 'CHK-001',
      method: 'CARD',
      currency: 'EUR',
      requiredAmount: 1210,
      receivedAmount: 0,
      appliedAmount: 0,
      changeAmount: 0,
      status: 'PROCESSING',
    });
  });

  it('starting establishes no money: nothing is confirmed', () => {
    expect(start()).toMatchObject({ receivedAmount: 0, appliedAmount: 0 });
  });

  it('returns a frozen state and modifies no input', () => {
    const payments = Object.freeze([pending]);
    const next = start(pending, payments);
    expect(Object.isFrozen(next)).toBe(true);
    expect(pending.status).toBe('PENDING');
    expect(payments).toEqual([paymentOf('PAY-001', 'PENDING')]);
  });

  describe('command', () => {
    it.each([null, 'PAY-001'])('rejects %s', (value) => {
      expect(() => start(pending, [pending], bad(value))).toThrow(
        errorWith(PaymentProcessorErrorCode.INVALID_PAYMENT_COMMAND),
      );
    });
    it('rejects an unexpected property such as a success claim', () => {
      expect(() =>
        start(pending, [pending], bad({ paymentId: 'PAY-001', success: true })),
      ).toThrow(
        errorWith(PaymentProcessorErrorCode.UNEXPECTED_COMMAND_PROPERTY),
      );
    });
    it('rejects a blank payment id', () => {
      expect(() => start(pending, [pending], { paymentId: ' ' })).toThrow(
        errorWith(PaymentProcessorErrorCode.INVALID_PAYMENT_ID),
      );
    });
  });

  describe('current payment', () => {
    it('PPE-01: rejects an invalid Payment State', () => {
      const invalid = paymentOf('PAY-001', 'PENDING', { requiredAmount: -5 });
      expect(() => start(invalid)).toThrow(
        errorWith(PaymentStateErrorCode.INVALID_REQUIRED_AMOUNT),
      );
    });
    it('PPE-12: rejects an unsupported method', () => {
      const voucher = paymentOf('PAY-001', 'PENDING', {
        method: bad('VOUCHER'),
      });
      expect(() => start(voucher)).toThrow(
        errorWith(PaymentStateErrorCode.INVALID_PAYMENT_METHOD),
      );
    });
    it('rejects a payment currency other than the checkout currency', () => {
      const dollars = paymentOf('PAY-001', 'PENDING', { currency: 'USD' });
      expect(() => start(dollars)).toThrow(
        errorWith(PaymentStateErrorCode.UNSUPPORTED_CURRENCY),
      );
    });
    it('PPE-02: rejects a command for another payment', () => {
      expect(() => start(pending, [pending], { paymentId: 'PAY-002' })).toThrow(
        errorWith(PaymentProcessorErrorCode.PAYMENT_ID_MISMATCH),
      );
    });
    it.each(['SUCCEEDED', 'FAILED', 'CANCELLED'] as const)(
      'PPI-09: never executes a %s payment again',
      (status) => {
        const terminal = paymentOf('PAY-001', status);
        expect(() => start(terminal)).toThrow(
          errorWith(PaymentProcessorErrorCode.PAYMENT_ALREADY_TERMINAL),
        );
      },
    );
    it.each(['PROCESSING', 'UNCERTAIN'] as const)(
      'PPE-03: rejects a %s payment',
      (status) => {
        const running = paymentOf('PAY-001', status);
        expect(() => start(running)).toThrow(
          errorWith(PaymentProcessorErrorCode.PAYMENT_NOT_PENDING),
        );
      },
    );
  });

  describe('eligibility', () => {
    it('rejects a payment missing from the authoritative collection', () => {
      expect(() => start(pending, [])).toThrow(
        errorWith(PaymentProcessorErrorCode.PAYMENT_NOT_IN_COLLECTION),
      );
    });
    it('rejects a cancelled checkout', () => {
      expect(() =>
        start(
          pending,
          [pending],
          undefined,
          sale,
          checkoutWith({ status: 'CANCELLED' }),
        ),
      ).toThrow(errorWith(PaymentManagerErrorCode.CHECKOUT_NOT_PREPARED));
    });
    it('rejects a completed sale', () => {
      expect(() =>
        start(pending, [pending], undefined, saleWith({ status: 'COMPLETED' })),
      ).toThrow(errorWith(PaymentManagerErrorCode.SALE_NOT_PENDING_PAYMENT));
    });
    it('rejects a payment amount that differs from the checkout', () => {
      const other = paymentOf('PAY-001', 'PENDING', { requiredAmount: 1000 });
      expect(() => start(other)).toThrow(
        errorWith(PaymentManagerErrorCode.PAYMENT_AMOUNT_MISMATCH),
      );
    });
    it('rejects a payment of another sale', () => {
      const other = paymentOf('PAY-001', 'PENDING', { saleId: 'SAL-002' });
      expect(() => start(other)).toThrow(
        errorWith(PaymentManagerErrorCode.PAYMENT_SALE_MISMATCH),
      );
    });
  });

  describe('retry protection', () => {
    it('PPE-11: rejects while another attempt is unresolved', () => {
      expect(() =>
        start(pending, [paymentOf('PAY-000', 'UNCERTAIN'), pending]),
      ).toThrow(errorWith(PaymentManagerErrorCode.UNRESOLVED_PAYMENT_ATTEMPT));
    });
    it('PPE-10: rejects once another attempt succeeded', () => {
      expect(() =>
        start(pending, [paymentOf('PAY-000', 'SUCCEEDED'), pending]),
      ).toThrow(errorWith(PaymentManagerErrorCode.CHECKOUT_ALREADY_PAID));
    });
    it('permits it after a failed attempt', () => {
      expect(
        start(pending, [paymentOf('PAY-000', 'FAILED'), pending]).status,
      ).toBe('PROCESSING');
    });
  });
});
