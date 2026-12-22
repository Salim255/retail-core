import { PaymentAmountInvariantsServiceImpl } from '../../payment-amount-validator/services/payment-amount-invariants/payment-amount-invariants.implementation.service.js';
import { PaymentAmountValidationServiceImpl } from '../../payment-amount-validator/services/payment-amount-validation/payment-amount-validation.implementation.service.js';
import { PaymentAmountSufficiencyServiceImpl } from '../../payment-amount-validator/services/payment-amount-sufficiency/payment-amount-sufficiency.implementation.service.js';
import { PaymentAmountCashCalculationServiceImpl } from '../../payment-amount-validator/services/payment-amount-cash-calculation/payment-amount-cash-calculation.implementation.service.js';
import { PaymentAmountCardValidationServiceImpl } from '../../payment-amount-validator/services/payment-amount-card-validation/payment-amount-card-validation.implementation.service.js';
import { PaymentAmountConsistencyServiceImpl } from '../../payment-amount-validator/services/payment-amount-consistency/payment-amount-consistency.implementation.service.js';
import { PaymentAmountValidatorServiceImpl } from '../../payment-amount-validator/services/payment-amount-validator.implementation.service.js';
import { SaleItemState } from '../../../seles/sale-state/types/sale-item-state.type.js';
import { SaleState } from '../../../seles/sale-state/types/sale-state.type.js';
import { SaleStatus } from '../../../seles/sale-state/types/sale-status.type.js';
import { SaleStateInvariantsServiceImpl } from '../../../seles/sale-state/services/sale-state-invariants/sale-state-invariants.implementation.service.js';
import { SaleStateCreationServiceImpl } from '../../../seles/sale-state/services/sale-state-creation/sale-state-creation.implementation.service.js';
import { SaleStateIdentityServiceImpl } from '../../../seles/sale-state/services/sale-state-identity/sale-state-identity.implementation.service.js';
import { SaleStateTotalsServiceImpl } from '../../../seles/sale-state/services/sale-state-totals/sale-state-totals.implementation.service.js';
import { SaleStateServiceImpl } from '../../../seles/sale-state/services/sale-state.implementation.service.js';
import { SalePricingInvariantsServiceImpl } from '../../../seles/sale-pricing-calculator/services/sale-pricing-invariants/sale-pricing-invariants.implementation.service.js';
import { SalePricingLineTotalServiceImpl } from '../../../seles/sale-pricing-calculator/services/sale-pricing-line-total/sale-pricing-line-total.implementation.service.js';
import { SalePricingSaleTotalServiceImpl } from '../../../seles/sale-pricing-calculator/services/sale-pricing-sale-total/sale-pricing-sale-total.implementation.service.js';
import { SalePricingTotalQuantityServiceImpl } from '../../../seles/sale-pricing-calculator/services/sale-pricing-total-quantity/sale-pricing-total-quantity.implementation.service.js';
import { SalePricingDistinctProductsServiceImpl } from '../../../seles/sale-pricing-calculator/services/sale-pricing-distinct-products/sale-pricing-distinct-products.implementation.service.js';
import { SalePricingSummaryServiceImpl } from '../../../seles/sale-pricing-calculator/services/sale-pricing-summary/sale-pricing-summary.implementation.service.js';
import { SalePricingCalculatorServiceImpl } from '../../../seles/sale-pricing-calculator/services/sale-pricing-calculator.implementation.service.js';
import { CheckoutState } from '../../../seles/checkout-manager/types/checkout-state.type.js';
import { CheckoutStateInvariantsServiceImpl } from '../../../seles/checkout-manager/services/checkout-state-invariants/checkout-state-invariants.implementation.service.js';
import { PaymentState } from '../../payment-state/types/payment-state.type.js';
import { PaymentStatus } from '../../payment-state/types/payment-status.type.js';
import { PaymentMethod } from '../../payment-state/types/payment-method.type.js';
import { PaymentStateInvariantsServiceImpl } from '../../payment-state/services/payment-state-invariants/payment-state-invariants.implementation.service.js';
import { PaymentStateCreationServiceImpl } from '../../payment-state/services/payment-state-creation/payment-state-creation.implementation.service.js';
import { PaymentStateIdentityServiceImpl } from '../../payment-state/services/payment-state-identity/payment-state-identity.implementation.service.js';
import { PaymentStateServiceImpl } from '../../payment-state/services/payment-state.implementation.service.js';
import { PaymentStateTransitionServiceImpl } from '../../payment-state/services/payment-state-transition/payment-state-transition.implementation.service.js';
import { PaymentLifecycleInvariantsServiceImpl } from '../../payment-lifecycle-manager/services/payment-lifecycle-invariants/payment-lifecycle-invariants.implementation.service.js';
import { PaymentLifecycleTransitionServiceImpl } from '../../payment-lifecycle-manager/services/payment-lifecycle-transition/payment-lifecycle-transition.implementation.service.js';
import { PaymentLifecycleResultValidationServiceImpl } from '../../payment-lifecycle-manager/services/payment-lifecycle-result-validation/payment-lifecycle-result-validation.implementation.service.js';
import { PaymentLifecycleProcessingStartServiceImpl } from '../../payment-lifecycle-manager/services/payment-lifecycle-processing-start/payment-lifecycle-processing-start.implementation.service.js';
import { PaymentLifecycleSuccessServiceImpl } from '../../payment-lifecycle-manager/services/payment-lifecycle-success/payment-lifecycle-success.implementation.service.js';
import { PaymentLifecycleFailureServiceImpl } from '../../payment-lifecycle-manager/services/payment-lifecycle-failure/payment-lifecycle-failure.implementation.service.js';
import { PaymentLifecycleUncertaintyServiceImpl } from '../../payment-lifecycle-manager/services/payment-lifecycle-uncertainty/payment-lifecycle-uncertainty.implementation.service.js';
import { PaymentLifecycleCancellationServiceImpl } from '../../payment-lifecycle-manager/services/payment-lifecycle-cancellation/payment-lifecycle-cancellation.implementation.service.js';
import { PaymentLifecycleEligibilityServiceImpl } from '../../payment-lifecycle-manager/services/payment-lifecycle-eligibility/payment-lifecycle-eligibility.implementation.service.js';
import { PaymentLifecycleManagerServiceImpl } from '../../payment-lifecycle-manager/services/payment-lifecycle-manager.implementation.service.js';
import { PaymentManagerInvariantsServiceImpl } from '../../payment-manager/services/payment-manager-invariants/payment-manager-invariants.implementation.service.js';
import { PaymentIdValidationServiceImpl } from '../../payment-manager/services/payment-id-validation/payment-id-validation.implementation.service.js';
import { PaymentCheckoutEligibilityServiceImpl } from '../../payment-manager/services/payment-checkout-eligibility/payment-checkout-eligibility.implementation.service.js';
import { PaymentAttemptValidationServiceImpl } from '../../payment-manager/services/payment-attempt-validation/payment-attempt-validation.implementation.service.js';
import { PaymentRetrievalServiceImpl } from '../../payment-manager/services/payment-retrieval/payment-retrieval.implementation.service.js';
import { PaymentCreationServiceImpl } from '../../payment-manager/services/payment-creation/payment-creation.implementation.service.js';
import { PaymentManagerServiceImpl } from '../../payment-manager/services/payment-manager.implementation.service.js';
import { PaymentManagerErrorCode } from '../../payment-manager/types/payment-manager-error-code.enum.js';
import { PaymentMethodInvariantsServiceImpl } from '../../payment-method-handler/services/payment-method-invariants/payment-method-invariants.implementation.service.js';
import { PaymentMethodResultNormalizationServiceImpl } from '../../payment-method-handler/services/payment-method-result-normalization/payment-method-result-normalization.implementation.service.js';
import { PaymentMethodCashHandlingServiceImpl } from '../../payment-method-handler/services/payment-method-cash-handling/payment-method-cash-handling.implementation.service.js';
import { PaymentMethodCardHandlingServiceImpl } from '../../payment-method-handler/services/payment-method-card-handling/payment-method-card-handling.implementation.service.js';
import { PaymentMethodSelectionServiceImpl } from '../../payment-method-handler/services/payment-method-selection/payment-method-selection.implementation.service.js';
import { PaymentMethodHandlerServiceImpl } from '../../payment-method-handler/services/payment-method-handler.implementation.service.js';
import { PaymentMethodHandlerErrorCode } from '../../payment-method-handler/types/payment-method-handler-error-code.enum.js';
import { CardExecutionEvidence } from '../../payment-method-handler/types/card-execution-evidence.type.js';
import { CashExecutionEvidence } from '../../payment-method-handler/types/cash-execution-evidence.type.js';
import { PaymentProcessorInvariantsServiceImpl } from '../services/payment-processor-invariants/payment-processor-invariants.implementation.service.js';
import { PaymentProcessorRetryProtectionServiceImpl } from '../services/payment-processor-retry-protection/payment-processor-retry-protection.implementation.service.js';
import { PaymentProcessorExecutionEligibilityServiceImpl } from '../services/payment-processor-execution-eligibility/payment-processor-execution-eligibility.implementation.service.js';
import { PaymentProcessorOutcomeRoutingServiceImpl } from '../services/payment-processor-outcome-routing/payment-processor-outcome-routing.implementation.service.js';
import { PaymentProcessorExecutionStartServiceImpl } from '../services/payment-processor-execution-start/payment-processor-execution-start.implementation.service.js';
import { PaymentProcessorOutcomeProcessingServiceImpl } from '../services/payment-processor-outcome-processing/payment-processor-outcome-processing.implementation.service.js';
import { PaymentProcessorUncertaintyResolutionServiceImpl } from '../services/payment-processor-uncertainty-resolution/payment-processor-uncertainty-resolution.implementation.service.js';
import { PaymentProcessorCheckoutAssessmentServiceImpl } from '../services/payment-processor-checkout-assessment/payment-processor-checkout-assessment.implementation.service.js';
import { PaymentProcessorServiceImpl } from '../services/payment-processor.implementation.service.js';
import { PaymentExecutionEvidence } from '../types/payment-execution-evidence.type.js';
import { PaymentResolutionEvidence } from '../types/payment-resolution-evidence.type.js';

describe('PaymentProcessorServiceImpl', () => {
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
  const handlerInvariants = new PaymentMethodInvariantsServiceImpl(
    paymentState,
    paymentAmountValidator,
  );
  const handlerNormalization = new PaymentMethodResultNormalizationServiceImpl(
    handlerInvariants,
  );
  const cashHandling = new PaymentMethodCashHandlingServiceImpl(
    handlerInvariants,
    handlerNormalization,
    paymentAmountValidator,
  );
  const cardHandling = new PaymentMethodCardHandlingServiceImpl(
    handlerInvariants,
    handlerNormalization,
  );
  const paymentMethodHandler = new PaymentMethodHandlerServiceImpl(
    new PaymentMethodSelectionServiceImpl(
      handlerInvariants,
      cashHandling,
      cardHandling,
    ),
    cashHandling,
    cardHandling,
  );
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
  const outcomeRouting = new PaymentProcessorOutcomeRoutingServiceImpl(
    invariants,
    paymentLifecycle,
  );
  const executionStart = new PaymentProcessorExecutionStartServiceImpl(
    invariants,
    executionEligibility,
    retryProtection,
    paymentLifecycle,
  );
  const outcomeProcessing = new PaymentProcessorOutcomeProcessingServiceImpl(
    invariants,
    paymentMethodHandler,
    outcomeRouting,
  );
  const uncertaintyResolution =
    new PaymentProcessorUncertaintyResolutionServiceImpl(
      invariants,
      paymentMethodHandler,
      outcomeRouting,
    );
  const checkoutAssessment = new PaymentProcessorCheckoutAssessmentServiceImpl(
    invariants,
    paymentManager,
    retryProtection,
  );
  const processor = new PaymentProcessorServiceImpl(
    executionStart,
    outcomeProcessing,
    uncertaintyResolution,
    checkoutAssessment,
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

  const cardApproved = (
    chargedAmount = 1210,
    currency = 'EUR',
    paymentId = 'PAY-001',
  ): CardExecutionEvidence =>
    Object.freeze({
      paymentId,
      outcome: 'APPROVED' as const,
      chargedAmount,
      currency,
    });
  const cardDeclined = (
    reason = 'CARD_DECLINED',
    paymentId = 'PAY-001',
  ): CardExecutionEvidence =>
    Object.freeze({ paymentId, outcome: 'DECLINED' as const, reason });
  const cardUnknown = (
    reason = 'PAYMENT_RESPONSE_TIMEOUT',
    paymentId = 'PAY-001',
  ): CardExecutionEvidence =>
    Object.freeze({ paymentId, outcome: 'UNKNOWN' as const, reason });
  const cashCompleted = (
    receivedAmount = 2000,
    returnedChange = 790,
    paymentId = 'PAY-001',
  ): CashExecutionEvidence =>
    Object.freeze({
      paymentId,
      outcome: 'COMPLETED' as const,
      receivedAmount,
      returnedChange,
    });

  /** A card operation of the attempt and the evidence it produced. */
  const cardExecution = (
    evidence: CardExecutionEvidence,
    paymentId = 'PAY-001',
  ): PaymentExecutionEvidence =>
    Object.freeze({
      method: 'CARD' as const,
      command: Object.freeze({ paymentId }),
      evidence,
    });
  /** A cash operation: the tender and the cashier's confirmation. */
  const cashExecution = (
    evidence: CashExecutionEvidence,
    tenderedAmount = 2000,
    paymentId = 'PAY-001',
  ): PaymentExecutionEvidence =>
    Object.freeze({
      method: 'CASH' as const,
      command: Object.freeze({ paymentId, tenderedAmount }),
      evidence,
    });
  /** New evidence about the original operation of PAY-001. */
  const resolutionOf = (
    inspectionEvidence: CardExecutionEvidence | CashExecutionEvidence,
    originalExecution: PaymentExecutionEvidence = cardExecution(cardUnknown()),
    paymentId = 'PAY-001',
  ): PaymentResolutionEvidence =>
    Object.freeze({ paymentId, originalExecution, inspectionEvidence });

  /** Creates attempt paymentId for CHK-001 through the Payment Manager. */
  const create = (
    paymentId: string,
    method: PaymentMethod,
    payments: readonly PaymentState[],
    currentCheckout: CheckoutState = checkout,
  ) =>
    paymentManager.createPayment(
      { paymentId, saleId: 'SAL-001', checkoutId: 'CHK-001', method },
      sale,
      currentCheckout,
      payments,
    );
  /** Replaces a payment record by its new state, keeping the order. */
  const record = (payments: readonly PaymentState[], payment: PaymentState) =>
    payments.map((p) => (p.paymentId === payment.paymentId ? payment : p));
  /** Creates, starts and executes one attempt; returns the new history. */
  const execute = (
    paymentId: string,
    payments: readonly PaymentState[],
    evidence: PaymentExecutionEvidence,
  ): readonly PaymentState[] => {
    const pending = create(paymentId, evidence.method, payments);
    const history = [...payments, pending];
    const processing = processor.startPayment(
      pending,
      { paymentId },
      sale,
      checkout,
      history,
    );
    const { payment } = processor.processPaymentOutcome(processing, {
      paymentId,
      evidence,
    });
    return record(history, payment);
  };
  const conditionOf = (payments: readonly PaymentState[]) =>
    processor.assessCheckoutPayment(checkout, payments).condition;

  it('delegates each operation', () => {
    const pending = paymentOf('PAY-001', 'PENDING');
    expect(
      processor.startPayment(
        pending,
        { paymentId: 'PAY-001' },
        sale,
        checkout,
        [pending],
      ).status,
    ).toBe('PROCESSING');
    expect(
      processor.processPaymentOutcome(paymentOf('PAY-001', 'PROCESSING'), {
        paymentId: 'PAY-001',
        evidence: cardExecution(cardApproved()),
      }).payment.status,
    ).toBe('SUCCEEDED');
    expect(
      processor.resolvePayment(paymentOf('PAY-001', 'UNCERTAIN'), {
        paymentId: 'PAY-001',
        evidence: resolutionOf(cardDeclined()),
      }).payment.status,
    ).toBe('FAILED');
    expect(processor.assessCheckoutPayment(checkout, []).condition).toBe(
      'NO_PAYMENT',
    );
  });

  it('PAY-001 card: PENDING -> PROCESSING -> SUCCEEDED, checkout satisfied', () => {
    const pending = create('PAY-001', 'CARD', []);
    expect(pending.status).toBe('PENDING');
    const processing = processor.startPayment(
      pending,
      { paymentId: 'PAY-001' },
      sale,
      checkout,
      [pending],
    );
    expect(
      processor.assessCheckoutPayment(checkout, [processing]),
    ).toMatchObject({
      condition: 'UNRESOLVED',
      unresolvedPaymentId: 'PAY-001',
    });
    const outcome = processor.processPaymentOutcome(processing, {
      paymentId: 'PAY-001',
      evidence: cardExecution(cardApproved()),
    });
    expect(
      processor.assessCheckoutPayment(checkout, [outcome.payment]),
    ).toEqual({
      checkoutId: 'CHK-001',
      saleId: 'SAL-001',
      currency: 'EUR',
      requiredAmount: 1210,
      condition: 'SATISFIED',
      confirmedAppliedAmount: 1210,
      successfulPaymentId: 'PAY-001',
      unresolvedPaymentId: null,
    });
  });

  it('PPI-13: never modifies the sale or the checkout', () => {
    execute('PAY-001', [], cardExecution(cardApproved()));
    expect(sale.status).toBe('PENDING_PAYMENT');
    expect(checkout.status).toBe('PREPARED');
  });

  describe('recommended experiments', () => {
    it('create two pending payments: the second attempt is rejected', () => {
      const first = create('PAY-001', 'CARD', []);
      expect(() => create('PAY-002', 'CARD', [first])).toThrow(
        errorWith(PaymentManagerErrorCode.UNRESOLVED_PAYMENT_ATTEMPT),
      );
    });

    it('execute a successful card payment: checkout payable for completion', () => {
      expect(
        conditionOf(execute('PAY-001', [], cardExecution(cardApproved()))),
      ).toBe('SATISFIED');
    });

    it('create another attempt after success: rejected', () => {
      const history = execute('PAY-001', [], cardExecution(cardApproved()));
      expect(() => create('PAY-002', 'CARD', history)).toThrow(
        errorWith(PaymentManagerErrorCode.CHECKOUT_ALREADY_PAID),
      );
    });

    it('execute a failed card payment: a new attempt is permitted', () => {
      const history = execute('PAY-001', [], cardExecution(cardDeclined()));
      expect(conditionOf(history)).toBe('NO_PAYMENT');
      const retried = execute(
        'PAY-002',
        history,
        cardExecution(cardApproved(1210, 'EUR', 'PAY-002'), 'PAY-002'),
      );
      expect(retried.map((p) => p.status)).toEqual(['FAILED', 'SUCCEEDED']);
      expect(conditionOf(retried)).toBe('SATISFIED');
    });

    it('produce an uncertain outcome: new attempts are blocked', () => {
      const history = execute('PAY-001', [], cardExecution(cardUnknown()));
      expect(conditionOf(history)).toBe('UNRESOLVED');
      expect(() => create('PAY-002', 'CARD', history)).toThrow(
        errorWith(PaymentManagerErrorCode.UNRESOLVED_PAYMENT_ATTEMPT),
      );
    });

    it('resolve uncertainty as failure: a new attempt is permitted', () => {
      const history = execute('PAY-001', [], cardExecution(cardUnknown()));
      const { payment, resolved } = processor.resolvePayment(history[0], {
        paymentId: 'PAY-001',
        evidence: resolutionOf(cardDeclined('NOT_CHARGED')),
      });
      expect(resolved).toBe(true);
      const resolvedHistory = record(history, payment);
      expect(conditionOf(resolvedHistory)).toBe('NO_PAYMENT');
      expect(create('PAY-002', 'CASH', resolvedHistory).status).toBe('PENDING');
    });

    it('resolve uncertainty as success: checkout payment satisfied', () => {
      const history = execute('PAY-001', [], cardExecution(cardUnknown()));
      const { payment } = processor.resolvePayment(history[0], {
        paymentId: 'PAY-001',
        evidence: resolutionOf(cardApproved()),
      });
      expect(conditionOf(record(history, payment))).toBe('SATISFIED');
    });

    it('resolve uncertainty inconclusively: the payment remains uncertain', () => {
      const history = execute('PAY-001', [], cardExecution(cardUnknown()));
      const result = processor.resolvePayment(history[0], {
        paymentId: 'PAY-001',
        evidence: resolutionOf(cardUnknown('STILL_UNKNOWN')),
      });
      expect(result.resolved).toBe(false);
      expect(result.payment).toBe(history[0]);
      expect(conditionOf(record(history, result.payment))).toBe('UNRESOLVED');
    });

    it('confirm insufficient cash as successful: rejected', () => {
      const pending = create('PAY-001', 'CASH', []);
      const processing = processor.startPayment(
        pending,
        { paymentId: 'PAY-001' },
        sale,
        checkout,
        [pending],
      );
      expect(() =>
        processor.processPaymentOutcome(processing, {
          paymentId: 'PAY-001',
          evidence: cashExecution(cashCompleted(1000, 0), 1000),
        }),
      ).toThrow(
        errorWith(PaymentMethodHandlerErrorCode.INSUFFICIENT_TENDERED_AMOUNT),
      );
    });

    it('pay EUR 20 for a EUR 12.10 checkout: EUR 7.90 change', () => {
      const [payment] = execute('PAY-001', [], cashExecution(cashCompleted()));
      expect(payment).toMatchObject({
        status: 'SUCCEEDED',
        receivedAmount: 2000,
        appliedAmount: 1210,
        changeAmount: 790,
      });
    });

    it('cancel a pending payment: another attempt is permitted', () => {
      const pending = create('PAY-001', 'CARD', []);
      const cancelled = paymentLifecycle.cancelPayment(pending, {
        paymentId: 'PAY-001',
      });
      expect(conditionOf([cancelled])).toBe('NO_PAYMENT');
      expect(create('PAY-002', 'CARD', [cancelled]).status).toBe('PENDING');
    });

    it('select a zero-total checkout: no payment required', () => {
      const free = checkoutWith({ requiredAmount: 0 });
      expect(processor.assessCheckoutPayment(free, []).condition).toBe(
        'NOT_REQUIRED',
      );
      expect(() => create('PAY-001', 'CARD', [], free)).toThrow(
        errorWith(PaymentManagerErrorCode.PAYMENT_NOT_REQUIRED),
      );
    });
  });
});
